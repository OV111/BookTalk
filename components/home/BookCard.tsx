"use client";

import { useState } from "react";
import { Mic } from "lucide-react";
import { TailChase } from "ldrs/react";
import "ldrs/react/TailChase.css";
import { Book } from "@/lib/constants";

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  // Deterministic pseudo-progress derived from the book id (works for any id format)
  const idHash = Array.from(String(book._id)).reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );
  const displayProgress = idHash % 100;
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="rounded-xl p-3 border border-border shadow-sm flex flex-col justify-between">
      <div>
        {/* Book Cover Container */}
        <div
          className="h-44 rounded-md flex items-center justify-center mb-3 overflow-hidden shadow-inner bg-muted relative"
          style={{ backgroundColor: "#F7ECD8" }}
        >
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <TailChase size="28" speed="1.75" color="currentColor" />
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={book.coverURL}
            alt={book.title}
            onLoad={() => setImageLoaded(true)}
            className={`w-24 h-36 object-cover rounded shadow-md transform hover:scale-105 transition-transform duration-200 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* Book Details */}
        <div className="font-semibold text-foreground line-clamp-1">
          {book.title}
        </div>
        <div className="text-xs text-muted-foreground mb-2">{book.author}</div>
      </div>

      <div>
        {/* Progress Track */}
        <div className="mt-2">
          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 rounded-full"
              style={{ width: `${displayProgress}%` }}
            />
          </div>
        </div>

        {/* Persona Badge */}
        <div className="mt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 bg-muted border border-border px-2.5 py-1 rounded-full font-medium">
            <Mic size={12} />
            Persona: Author
          </span>
        </div>
      </div>
    </div>
  );
}
