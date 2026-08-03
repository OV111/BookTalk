"use server";

import { CreateBook, TextSegment } from "@/types/types";
import Book from "@/database/models/book.model";
import { connectToDatabase } from "@/database/mongoose";
import { generateSlug, serializeData } from "@/lib/utils";
import BookSegment from "@/database/models/book-segment.model";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getUserPlan } from "@/lib/subscription.server";
import { reconcileSubscription } from "@/lib/subscription-reconcile.server";
import { PLAN_LIMITS } from "@/lib/subscription-constants";
import { generateEmbedding, generateEmbeddings } from "@/lib/embeddings";
import { generateBookDescription } from "@/lib/llm";
import mongoose from "mongoose";

export const getBookBySlug = async (slug: string) => {
  try {
    await connectToDatabase();
    const book = await Book.findOne({ slug }).lean();
    if (!book) return { success: false, error: "Not found" };
    return { success: true, data: serializeData(book) };
  } catch (e) {
    return { success: false, error: String(e) };
  }
};

export const getBookDescription = async (
  bookId: string,
  title: string,
  author: string,
) => {
  try {
    await connectToDatabase();
    const openingSegments = await BookSegment.find({ bookId })
      .sort({ segmentIndex: 1 })
      .limit(3)
      .lean();

    const description = await generateBookDescription(
      title,
      author,
      openingSegments.map((s) => s.content),
    );
    return { success: true, data: description };
  } catch (e) {
    console.error("[getBookDescription] failed:", e);
    return { success: false, error: String(e), data: "" };
  }
};

export const incrementBookView = async (bookId: string) => {
  try {
    await connectToDatabase();
    await Book.findByIdAndUpdate(bookId, { $inc: { viewCount: 1 } });
    return { success: true };
  } catch (e) {
    console.error("[incrementBookView] failed:", e);
    return { success: false, error: String(e) };
  }
};

export const getTrendingBooks = async (limit: number = 8) => {
  try {
    await connectToDatabase();
    const books = await Book.find({ isTrending: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return { success: true, data: serializeData(books) };
  } catch (e) {
    console.error("[getTrendingBooks] failed:", e);
    return { success: false, error: String(e), data: [] };
  }
};

export const getBooksByUser = async (clerkId: string) => {
  try {
    await connectToDatabase();
    const books = await Book.find({ clerkId }).sort({ createdAt: -1 }).lean();
    return { success: true, data: serializeData(books) };
  } catch (e) {
    console.error("[getBooksByUser] failed:", e);
    return { success: false, error: String(e), data: [] };
  }
};

export const checkBookExists = async (title: string) => {
  try {
    await connectToDatabase();
    const slug = generateSlug(title);

    const existingBook = await Book.findOne({ slug }).lean();

    if (existingBook) {
      return {
        exists: true,
        data: serializeData(existingBook),
      };
    }
    return { exists: false };
  } catch (e) {
    console.log(e);
    return {
      exists: false,
      error: e,
    };
  }
};

export const createBook = async (data: CreateBook) => {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const userId = session?.user?.id;
    if (!userId || userId !== data.clerkId) {
      return { success: false, error: "Unauthorized" };
    }

    await connectToDatabase();

    const slug = generateSlug(data.title);

    const existingBook = await Book.findOne({ slug }).maxTimeMS(5000).lean();
    if (existingBook) {
      return {
        success: true,
        data: serializeData(existingBook),
        alreadyExists: true,
      };
    }

    // Self-heal a missed webhook before the limit check runs, so a user
    // whose plan changed doesn't get stuck on stale Clerk-cached metadata.
    await reconcileSubscription();

    const plan = await getUserPlan();
    const limits = PLAN_LIMITS[plan];
    const bookCount = await Book.countDocuments({ clerkId: userId });

    if (bookCount >= limits.maxBooks) {
      return {
        success: false,
        error: `You have reached the maximum number of books allowed for your ${plan} plan (${limits.maxBooks}). Please upgrade to add more books.`,
        isBillingError: true,
      };
    }

    const book = await Book.create({ ...data, slug, totalSegments: 0 });
    return { success: true, data: serializeData(book) };
  } catch (e) {
    console.error("[createBook] failed:", e);
    return { success: false, error: String(e) };
  }
};

export const saveBookSegments = async (
  bookId: string,
  clerkId: string,
  segments: TextSegment[],
) => {
  try {
    await connectToDatabase();

    const embeddings = await generateEmbeddings(segments.map((s) => s.text));

    const segmentsToInsert = segments.map(
      ({ text, segmentIndex, pageNumber, wordCount }, i) => ({
        clerkId,
        bookId,
        content: text,
        segmentIndex,
        pageNumber,
        wordCount,
        embedding: embeddings[i],
      }),
    );
    await BookSegment.insertMany(segmentsToInsert);
    await Book.findByIdAndUpdate(bookId, { totalSegments: segments.length });
    return {
      success: true,
      data: { segmentsCreated: segments.length },
    };
  } catch (e) {
    console.log(e);
    await BookSegment.deleteMany({ bookId });
    await Book.findByIdAndDelete(bookId);
    return {
      success: false,
      error: e,
    };
  }
};

export const searchBookSegments = async (
  bookId: string,
  query: string,
  limit: number = 3,
) => {
  try {
    await connectToDatabase();

    const queryEmbedding = await generateEmbedding(query);
    const bookObjectId = new mongoose.Types.ObjectId(bookId);

    const results = await BookSegment.aggregate([
      {
        $vectorSearch: {
          index: "booktalk",
          path: "embedding",
          queryVector: queryEmbedding,
          filter: { bookId: bookObjectId },
          numCandidates: 100,
          limit,
        },
      },
      {
        $project: {
          content: 1,
          pageNumber: 1,
          segmentIndex: 1,
          score: { $meta: "vectorSearchScore" },
        },
      },
    ]);

    return { success: true, data: results };
  } catch (e) {
    console.error("[searchBookSegments] failed:", e);
    return { success: false, error: String(e), data: [] };
  }
};

export const searchAllUserSegments = async (
  clerkId: string,
  query: string,
  limit: number = 5,
) => {
  try {
    await connectToDatabase();

    const queryEmbedding = await generateEmbedding(query);

    const results = await BookSegment.aggregate([
      {
        $vectorSearch: {
          index: "booktalk",
          path: "embedding",
          queryVector: queryEmbedding,
          filter: { clerkId },
          numCandidates: 100,
          limit,
        },
      },
      {
        $lookup: {
          from: "books",
          localField: "bookId",
          foreignField: "_id",
          as: "book",
        },
      },
      {
        $project: {
          content: 1,
          pageNumber: 1,
          segmentIndex: 1,
          bookId: 1,
          bookTitle: { $arrayElemAt: ["$book.title", 0] },
          score: { $meta: "vectorSearchScore" },
        },
      },
    ]);

    return { success: true, data: results };
  } catch (e) {
    console.error("[searchAllUserSegments] failed:", e);
    return { success: false, error: String(e), data: [] };
  }
};
