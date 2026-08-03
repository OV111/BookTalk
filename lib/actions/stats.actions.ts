"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import Book from "@/database/models/book.model";
import BookSegment from "@/database/models/book-segment.model";
import VoiceSession from "@/database/models/voice-session.model";
import { connectToDatabase } from "@/database/mongoose";
import { serializeData } from "@/lib/utils";

export const getUserStats = async () => {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const userId = session?.user?.id;
    if (!userId) return { success: false, error: "Unauthorized" };

    await connectToDatabase();

    const [
      totalBooks,
      totalSegments,
      genreBreakdown,
      voiceAgg,
      recentBooks,
    ] = await Promise.all([
      Book.countDocuments({ clerkId: userId }),
      BookSegment.countDocuments({ clerkId: userId }),
      Book.aggregate([
        { $match: { clerkId: userId } },
        { $group: { _id: "$genre", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      VoiceSession.aggregate([
        { $match: { clerkId: userId } },
        {
          $group: {
            _id: null,
            totalSessions: { $sum: 1 },
            totalSeconds: { $sum: "$durationSeconds" },
          },
        },
      ]),
      Book.find({ clerkId: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("title author genre createdAt")
        .lean(),
    ]);

    return {
      success: true,
      data: serializeData({
        totalBooks,
        totalSegments,
        genreBreakdown: genreBreakdown.map((g) => ({
          genre: g._id ?? "Uncategorized",
          count: g.count,
        })),
        totalVoiceSessions: voiceAgg[0]?.totalSessions ?? 0,
        totalVoiceSeconds: voiceAgg[0]?.totalSeconds ?? 0,
        recentBooks,
      }),
    };
  } catch (e) {
    console.error("[getUserStats] failed:", e);
    return { success: false, error: String(e) };
  }
};
