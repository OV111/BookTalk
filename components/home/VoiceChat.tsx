"use client";

import { Mic, Square, Loader2 } from "lucide-react";
import { useVapi } from "@/hooks/useVapi";
import MarkdownMessage from "./MarkdownMessage";

interface Book {
  _id: string;
  title: string;
  author: string;
  persona?: string;
}

export default function VoiceChat({ book }: { book: Book }) {
  const {
    status,
    isActive,
    messages,
    currentMessage,
    currentUserMessage,
    start,
    stop,
    error,
    clearError,
  } = useVapi(book);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <button
          onClick={isActive ? stop : start}
          disabled={status === "connecting"}
          className={`cursor-pointer flex items-center justify-center w-14 h-14 rounded-full transition-colors disabled:opacity-50 ${
            isActive
              ? "bg-red-500 hover:bg-red-600"
              : "bg-sky-600 hover:bg-sky-700"
          }`}
          aria-label={isActive ? "Stop voice chat" : "Start voice chat"}
        >
          {status === "connecting" ? (
            <Loader2 className="animate-spin text-white" size={22} />
          ) : isActive ? (
            <Square className="text-white" size={20} fill="white" />
          ) : (
            <Mic className="text-white" size={22} />
          )}
        </button>

        <span className="text-sm text-muted-foreground capitalize">
          {status === "idle" ? "Tap to talk about this book" : status}
        </span>
      </div>

      {error && (
        <div className="text-sm text-red-500 flex items-center gap-2">
          {error}
          <button onClick={clearError} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {(currentUserMessage || currentMessage) && (
        <div className="text-sm text-muted-foreground italic">
          {currentUserMessage && <p>You: {currentUserMessage}</p>}
          {currentMessage && <p>Assistant: {currentMessage}</p>}
        </div>
      )}

      {messages.length > 0 && (
        <div className="flex flex-col gap-3 max-h-64 overflow-y-auto overflow-x-hidden bg-muted rounded-xl p-4 scrollbar-thin">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-2 ${
                  m.role === "user"
                    ? "bg-sky-600 text-white"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                <MarkdownMessage
                  content={m.content}
                  tone={m.role === "user" ? "user" : "assistant"}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
