"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import MarkdownMessage from "./MarkdownMessage";

interface Source {
  _id?: string;
  content?: string;
  pageNumber?: number;
  segmentIndex: number;
  bookId?: string;
  bookTitle?: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export default function LibraryChat({
  bookId,
  initialMessages = [],
}: {
  bookId?: string;
  initialMessages?: Message[];
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const question = input.trim();
    if (!question || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, bookId }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.error || "Something went wrong." },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer, sources: data.sources },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Failed to reach the server." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="bg-white rounded-xl p-4 min-h-[140px] max-h-[400px] overflow-y-auto overflow-x-hidden flex flex-col gap-3 scrollbar-thin">
        {messages.length === 0 && (
          <p className="text-sm text-gray-400 text-center mt-8">
            {bookId
              ? "Ask anything about this book..."
              : "Ask across your library — compare books, find passages, explore ideas."}
          </p>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col gap-1 ${msg.role === "user" ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[85%] rounded-xl px-4 py-2 ${
                msg.role === "user"
                  ? "bg-sky-600 text-white"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              <MarkdownMessage
                content={msg.content}
                tone={msg.role === "user" ? "user" : "assistant"}
              />
            </div>

            {msg.sources && msg.sources.length > 0 && (
              <div className="flex flex-col gap-1 max-w-[85%] mt-1">
                {msg.sources.map((src, j) => (
                  <div key={j} className="text-xs text-gray-400 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1">
                    {src.bookTitle && <span className="font-medium text-gray-500">{src.bookTitle} · </span>}
                    {src.pageNumber ? `Page ${src.pageNumber}` : `Segment ${src.segmentIndex + 1}`}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-start">
            <div className="bg-gray-100 rounded-xl px-4 py-2 text-sm text-gray-400 animate-pulse">
              Searching...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="flex gap-3">
        <input
          className="flex-1 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          placeholder={bookId ? "Ask about this book..." : "Compare what two books say about focus..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          disabled={loading}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          className="cursor-pointer bg-sky-600 text-white px-4 rounded-xl flex items-center gap-2 disabled:opacity-50"
        >
          <Send size={16} />
          Send
        </button>
      </div>
    </section>
  );
}
