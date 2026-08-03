import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  searchBookSegments,
  searchAllUserSegments,
} from "@/lib/actions/book.actions";
import { saveMessage } from "@/lib/actions/message.actions";
import { generateAnswer } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { question, bookId } = await req.json();
    if (!question?.trim()) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    // bookId present -> chat scoped to one book (persisted to history).
    // bookId absent -> library-wide search across all of the user's books.
    const searchResult = bookId
      ? await searchBookSegments(bookId, question, 5)
      : await searchAllUserSegments(userId, question, 5);

    if (!searchResult.success) {
      return NextResponse.json({ error: "Search failed" }, { status: 500 });
    }

    const sources = searchResult.data;
    const answer = await generateAnswer(
      question,
      sources.map((s: { content: string }) => s.content),
    );

    if (bookId) {
      await saveMessage(bookId, "user", question);
      await saveMessage(
        bookId,
        "assistant",
        answer,
        sources.map((s: { segmentIndex: number; pageNumber?: number }) => ({
          segmentIndex: s.segmentIndex,
          pageNumber: s.pageNumber,
        })),
      );
    }

    return NextResponse.json({ answer, sources });
  } catch (e) {
    console.error("[chat/route]", e);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
