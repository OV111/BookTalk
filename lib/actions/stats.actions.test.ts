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
  default: { countDocuments: vi.fn(), aggregate: vi.fn(), find: vi.fn() },
}));

vi.mock("@/database/models/book-segment.model", () => ({
  default: { countDocuments: vi.fn() },
}));

vi.mock("@/database/models/voice-session.model", () => ({
  default: { aggregate: vi.fn() },
}));

import { auth } from "@/lib/auth";
import Book from "@/database/models/book.model";
import BookSegment from "@/database/models/book-segment.model";
import VoiceSession from "@/database/models/voice-session.model";
import { getUserStats } from "./stats.actions";

describe("getUserStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns Unauthorized when there is no signed-in user", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null as never);

    const result = await getUserStats();

    expect(result).toEqual({ success: false, error: "Unauthorized" });
  });

  it("aggregates stats scoped to the signed-in user", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Book.countDocuments).mockResolvedValue(3 as never);
    vi.mocked(BookSegment.countDocuments).mockResolvedValue(42 as never);
    vi.mocked(Book.aggregate).mockResolvedValue([
      { _id: "Fantasy", count: 2 },
      { _id: null, count: 1 },
    ] as never);
    vi.mocked(VoiceSession.aggregate).mockResolvedValue([
      { _id: null, totalSessions: 5, totalSeconds: 300 },
    ] as never);
    vi.mocked(Book.find).mockReturnValue({
      sort: () => ({
        limit: () => ({
          select: () => ({
            lean: () => Promise.resolve([{ title: "Dune" }]),
          }),
        }),
      }),
    } as never);

    const result = await getUserStats();

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      totalBooks: 3,
      totalSegments: 42,
      genreBreakdown: [
        { genre: "Fantasy", count: 2 },
        { genre: "Uncategorized", count: 1 },
      ],
      totalVoiceSessions: 5,
      totalVoiceSeconds: 300,
      recentBooks: [{ title: "Dune" }],
    });

    expect(Book.countDocuments).toHaveBeenCalledWith({ clerkId: "user_123" });
    expect(BookSegment.countDocuments).toHaveBeenCalledWith({
      clerkId: "user_123",
    });
  });

  it("defaults voice stats to zero when the user has no sessions", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Book.countDocuments).mockResolvedValue(0 as never);
    vi.mocked(BookSegment.countDocuments).mockResolvedValue(0 as never);
    vi.mocked(Book.aggregate).mockResolvedValue([] as never);
    vi.mocked(VoiceSession.aggregate).mockResolvedValue([] as never);
    vi.mocked(Book.find).mockReturnValue({
      sort: () => ({
        limit: () => ({
          select: () => ({ lean: () => Promise.resolve([]) }),
        }),
      }),
    } as never);

    const result = await getUserStats();

    expect(result.data).toMatchObject({
      totalVoiceSessions: 0,
      totalVoiceSeconds: 0,
      genreBreakdown: [],
      recentBooks: [],
    });
  });

  it("returns an error result when the database call throws", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Book.countDocuments).mockRejectedValue(new Error("db down"));

    const result = await getUserStats();

    expect(result.success).toBe(false);
    expect(result.error).toContain("db down");
  });
});
