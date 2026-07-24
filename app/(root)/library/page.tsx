"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import BookCard from "@/components/home/BookCard";
import LibraryChat from "@/components/home/LibraryChat";
import {
  sampleBooks,
  genres,
  trendingBooks,
  recommendedBooks,
} from "@/lib/constants";

export default function LibraryPage() {
  const [query, setQuery] = useState("");
  const [activeGenre, setActiveGenre] = useState<string>("All");

  const filteredBooks = sampleBooks.filter((book) => {
    const matchesQuery = `${book.title} ${book.author}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesGenre = activeGenre === "All" || book.genre === activeGenre;
    return matchesQuery && matchesGenre;
  });

  return (
    <main className="min-h-[80vh] px-6 py-2 pt-4 max-w-7xl mx-auto font-sans">
      {/* Trending */}
       {/* All books + search + genre filter */}
      <section className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <h1 className="text-2xl md:text-3xl font-serif text-gray-900">
            Your Library
          </h1>

          <div className="relative">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title or author"
              className="pl-9 pr-3 py-2 border rounded-xl w-full sm:w-72"
            />
            <Search size={16} className="absolute left-3 top-3 text-gray-400" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {["All", ...genres].map((genre) => (
            <button
              key={genre}
              onClick={() => setActiveGenre(genre)}
              className={`cursor-pointer px-3 py-1.5 rounded-full text-sm border transition-colors ${
                activeGenre === genre
                  ? "bg-sky-600 text-white border-sky-600"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {filteredBooks.map((book) => (
            <Link href={`/books/${book.slug}`} key={book._id}>
              <BookCard book={book} />
            </Link>
          ))}

          <Link
            href="/books/new"
            className="rounded-xl p-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
          >
            <div className="mb-3">
              <Plus />
            </div>
            <div className="font-medium text-sm">Add new book</div>
          </Link>
        </div>

        {filteredBooks.length === 0 && (
          <p className="text-sm text-gray-400 text-center mb-10">
            No books match &ldquo;{query}&rdquo; in {activeGenre}.
          </p>
        )}
      </section>
      {trendingBooks.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-4">Trending now</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {trendingBooks.map((book) => (
              <Link href={`/books/${book.slug}`} key={book._id}>
                <BookCard book={book} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recommended */}
      {recommendedBooks.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-4">Recommended for you</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {recommendedBooks.map((book) => (
              <Link href={`/books/${book.slug}`} key={book._id}>
                <BookCard book={book} />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold mb-4">Ask your library</h2>
        <LibraryChat />
      </section>
    </main>
  );
}
