"use server";

import { CreateBook, TextSegment } from "@/types/types";
import Book from "@/database/models/book.model";
import { connectToDatabase } from "@/database/mongoose";
import { generateSlug, serializeData } from "@/lib/utils";
import BookSegment from "@/database/models/book-segment.model";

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
    const segmentsToInsert = segments.map(
      ({ text, segmentIndex, pageNumber, wordCount }) => ({
        clerkId,
        bookId,
        content: text,
        segmentIndex,
        pageNumber,
        wordCount,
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
