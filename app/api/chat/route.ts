import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/database/mongoose";
import BookSegment from "@/database/models/book-segment.model";
import { serializeData } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { question, bookId } = await req.json();
    if (!question?.trim()) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    await connectToDatabase();

    const filter: Record<string, unknown> = {
      $text: { $search: question },
      clerkId: userId,
    };
    if (bookId) filter.bookId = bookId;

    const segments = await BookSegment.find(filter, {
      score: { $meta: "textScore" },
      content: 1,
      pageNumber: 1,
      segmentIndex: 1,
      bookId: 1,
    })
      .sort({ score: { $meta: "textScore" } })
      .limit(5)
      .lean();

    const sources = serializeData(segments);

    // TODO: Replace with Claude/OpenAI call
    // const answer = await generateAnswer(question, sources);
    const answer =
      sources.length > 0
        ? sources.map((s: { content: string }) => s.content).join("\n\n---\n\n")
        : "No relevant passages found in your library for that question.";

    return NextResponse.json({ answer, sources });
  } catch (e) {
    console.error("[chat/route]", e);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
