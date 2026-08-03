import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));

vi.mock("@/database/mongoose", () => ({
  connectToDatabase: vi.fn(),
}));

vi.mock("@/database/models/book.model", () => ({
  default: {
    findOne: vi.fn(),
    find: vi.fn(),
    countDocuments: vi.fn(),
    create: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  },
}));

vi.mock("@/database/models/book-segment.model", () => ({
  default: {
    find: vi.fn(),
    insertMany: vi.fn(),
    deleteMany: vi.fn(),
    aggregate: vi.fn(),
  },
}));

vi.mock("@/lib/subscription.server", () => ({
  getUserPlan: vi.fn(),
}));

vi.mock("@/lib/subscription-reconcile.server", () => ({
  reconcileSubscription: vi.fn(),
}));

vi.mock("@/lib/embeddings", () => ({
  generateEmbedding: vi.fn(),
  generateEmbeddings: vi.fn(),
}));

vi.mock("@/lib/llm", () => ({
  generateBookDescription: vi.fn(),
}));

import { auth } from "@/lib/auth";
import Book from "@/database/models/book.model";
import BookSegment from "@/database/models/book-segment.model";
import { getUserPlan } from "@/lib/subscription.server";
import { reconcileSubscription } from "@/lib/subscription-reconcile.server";
import { generateEmbedding, generateEmbeddings } from "@/lib/embeddings";
import { generateBookDescription } from "@/lib/llm";
import {
  checkBookExists,
  createBook,
  getBookBySlug,
  getBookDescription,
  getBooksByUser,
  saveBookSegments,
  searchBookSegments,
} from "./book.actions";

const baseBookData = {
  clerkId: "user_123",
  title: "Dune",
  author: "Frank Herbert",
  fileURL: "https://blob/file.pdf",
  fileBlobKey: "key",
  fileSize: 1000,
};

describe("getBookBySlug", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns Not found when no book matches", async () => {
    vi.mocked(Book.findOne).mockReturnValue({
      lean: () => Promise.resolve(null),
    } as never);

    const result = await getBookBySlug("missing");

    expect(result).toEqual({ success: false, error: "Not found" });
  });

  it("returns the serialized book when found", async () => {
    vi.mocked(Book.findOne).mockReturnValue({
      lean: () => Promise.resolve({ title: "Dune", slug: "dune" }),
    } as never);

    const result = await getBookBySlug("dune");

    expect(result).toEqual({
      success: true,
      data: { title: "Dune", slug: "dune" },
    });
  });
});

describe("getBooksByUser", () => {
  beforeEach(() => vi.clearAllMocks());

  it("scopes the query to the given clerkId", async () => {
    const sort = vi.fn().mockReturnValue({
      lean: () => Promise.resolve([{ title: "Dune" }]),
    });
    vi.mocked(Book.find).mockReturnValue({ sort } as never);

    const result = await getBooksByUser("user_123");

    expect(Book.find).toHaveBeenCalledWith({ clerkId: "user_123" });
    expect(result).toEqual({ success: true, data: [{ title: "Dune" }] });
  });

  it("returns an error result when the database call throws", async () => {
    vi.mocked(Book.find).mockImplementation(() => {
      throw new Error("db down");
    });

    const result = await getBooksByUser("user_123");

    expect(result.success).toBe(false);
    expect(result.data).toEqual([]);
  });
});

describe("checkBookExists", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reports exists:false when no book has that slug", async () => {
    vi.mocked(Book.findOne).mockReturnValue({
      lean: () => Promise.resolve(null),
    } as never);

    const result = await checkBookExists("New Title");

    expect(result).toEqual({ exists: false });
  });

  it("reports exists:true with the existing book data", async () => {
    vi.mocked(Book.findOne).mockReturnValue({
      lean: () => Promise.resolve({ slug: "dune" }),
    } as never);

    const result = await checkBookExists("Dune");

    expect(result).toEqual({ exists: true, data: { slug: "dune" } });
  });
});

describe("createBook", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns Unauthorized when there is no signed-in user", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null as never);

    const result = await createBook(baseBookData);

    expect(result).toEqual({ success: false, error: "Unauthorized" });
  });

  it("returns Unauthorized when the signed-in user doesn't match clerkId", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "someone_else" },
    } as never);

    const result = await createBook(baseBookData);

    expect(result).toEqual({ success: false, error: "Unauthorized" });
  });

  it("short-circuits with alreadyExists when the slug is taken", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Book.findOne).mockReturnValue({
      maxTimeMS: () => ({ lean: () => Promise.resolve({ slug: "dune" }) }),
    } as never);

    const result = await createBook(baseBookData);

    expect(result).toEqual({
      success: true,
      data: { slug: "dune" },
      alreadyExists: true,
    });
    expect(reconcileSubscription).not.toHaveBeenCalled();
  });

  it("blocks creation once the plan's book limit is reached", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Book.findOne).mockReturnValue({
      maxTimeMS: () => ({ lean: () => Promise.resolve(null) }),
    } as never);
    vi.mocked(reconcileSubscription).mockResolvedValue(undefined);
    vi.mocked(getUserPlan).mockResolvedValue("free");
    vi.mocked(Book.countDocuments).mockResolvedValue(5 as never);

    const result = await createBook(baseBookData);

    expect(result).toEqual({
      success: false,
      error:
        "You have reached the maximum number of books allowed for your free plan (5). Please upgrade to add more books.",
      isBillingError: true,
    });
    expect(Book.create).not.toHaveBeenCalled();
  });

  it("creates the book when under the plan limit", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Book.findOne).mockReturnValue({
      maxTimeMS: () => ({ lean: () => Promise.resolve(null) }),
    } as never);
    vi.mocked(reconcileSubscription).mockResolvedValue(undefined);
    vi.mocked(getUserPlan).mockResolvedValue("free");
    vi.mocked(Book.countDocuments).mockResolvedValue(2 as never);
    vi.mocked(Book.create).mockResolvedValue({
      ...baseBookData,
      slug: "dune",
      totalSegments: 0,
    } as never);

    const result = await createBook(baseBookData);

    expect(Book.create).toHaveBeenCalledWith({
      ...baseBookData,
      slug: "dune",
      totalSegments: 0,
    });
    expect(result.success).toBe(true);
  });

  it("allows unlimited books on the pro plan", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Book.findOne).mockReturnValue({
      maxTimeMS: () => ({ lean: () => Promise.resolve(null) }),
    } as never);
    vi.mocked(reconcileSubscription).mockResolvedValue(undefined);
    vi.mocked(getUserPlan).mockResolvedValue("pro");
    vi.mocked(Book.countDocuments).mockResolvedValue(1000 as never);
    vi.mocked(Book.create).mockResolvedValue({
      ...baseBookData,
      slug: "dune",
    } as never);

    const result = await createBook(baseBookData);

    expect(result.success).toBe(true);
  });

  it("returns an error result when the database throws", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Book.findOne).mockImplementation(() => {
      throw new Error("db down");
    });

    const result = await createBook(baseBookData);

    expect(result.success).toBe(false);
    expect(result.error).toContain("db down");
  });
});

describe("saveBookSegments", () => {
  beforeEach(() => vi.clearAllMocks());

  const segments = [
    { text: "hello world", segmentIndex: 0, pageNumber: 1, wordCount: 2 },
  ];

  it("embeds and inserts segments, then updates totalSegments", async () => {
    vi.mocked(generateEmbeddings).mockResolvedValue([[0.1, 0.2]]);
    vi.mocked(BookSegment.insertMany).mockResolvedValue([] as never);
    vi.mocked(Book.findByIdAndUpdate).mockResolvedValue({} as never);

    const result = await saveBookSegments("book1", "user_123", segments);

    expect(generateEmbeddings).toHaveBeenCalledWith(["hello world"]);
    expect(BookSegment.insertMany).toHaveBeenCalledWith([
      {
        clerkId: "user_123",
        bookId: "book1",
        content: "hello world",
        segmentIndex: 0,
        pageNumber: 1,
        wordCount: 2,
        embedding: [0.1, 0.2],
      },
    ]);
    expect(Book.findByIdAndUpdate).toHaveBeenCalledWith("book1", {
      totalSegments: 1,
    });
    expect(result).toEqual({ success: true, data: { segmentsCreated: 1 } });
  });

  it("rolls back the book and segments when insertion fails", async () => {
    vi.mocked(generateEmbeddings).mockResolvedValue([[0.1, 0.2]]);
    vi.mocked(BookSegment.insertMany).mockRejectedValue(new Error("insert failed"));
    vi.mocked(BookSegment.deleteMany).mockResolvedValue({} as never);
    vi.mocked(Book.findByIdAndDelete).mockResolvedValue({} as never);

    const result = await saveBookSegments("book1", "user_123", segments);

    expect(BookSegment.deleteMany).toHaveBeenCalledWith({ bookId: "book1" });
    expect(Book.findByIdAndDelete).toHaveBeenCalledWith("book1");
    expect(result.success).toBe(false);
  });
});

describe("searchBookSegments", () => {
  beforeEach(() => vi.clearAllMocks());

  it("runs a vector search scoped to the book and returns results", async () => {
    vi.mocked(generateEmbedding).mockResolvedValue([0.1, 0.2]);
    vi.mocked(BookSegment.aggregate).mockResolvedValue([
      { content: "chunk", score: 0.9 },
    ] as never);

    const result = await searchBookSegments(
      "507f1f77bcf86cd799439011",
      "what happens next?",
    );

    expect(generateEmbedding).toHaveBeenCalledWith("what happens next?");
    expect(result).toEqual({
      success: true,
      data: [{ content: "chunk", score: 0.9 }],
    });
  });

  it("returns an empty result set when the search throws", async () => {
    vi.mocked(generateEmbedding).mockRejectedValue(new Error("embedding failed"));

    const result = await searchBookSegments("507f1f77bcf86cd799439011", "q");

    expect(result.success).toBe(false);
    expect(result.data).toEqual([]);
  });
});

describe("getBookDescription", () => {
  beforeEach(() => vi.clearAllMocks());

  it("generates a description from the opening segments", async () => {
    vi.mocked(BookSegment.find).mockReturnValue({
      sort: () => ({
        limit: () => ({
          lean: () =>
            Promise.resolve([
              { content: "Once upon a time" },
              { content: "there was a desert planet" },
            ]),
        }),
      }),
    } as never);
    vi.mocked(generateBookDescription).mockResolvedValue("A gripping tale.");

    const result = await getBookDescription("book1", "Dune", "Frank Herbert");

    expect(generateBookDescription).toHaveBeenCalledWith("Dune", "Frank Herbert", [
      "Once upon a time",
      "there was a desert planet",
    ]);
    expect(result).toEqual({ success: true, data: "A gripping tale." });
  });

  it("returns an empty-string result when generation fails", async () => {
    vi.mocked(BookSegment.find).mockReturnValue({
      sort: () => ({
        limit: () => ({ lean: () => Promise.resolve([]) }),
      }),
    } as never);
    vi.mocked(generateBookDescription).mockRejectedValue(new Error("llm down"));

    const result = await getBookDescription("book1", "Dune", "Frank Herbert");

    expect(result).toEqual({
      success: false,
      error: expect.stringContaining("llm down"),
      data: "",
    });
  });
});
