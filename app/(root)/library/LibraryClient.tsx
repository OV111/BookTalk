"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import BookCard from "@/components/home/BookCard";
import LibraryChat from "@/components/home/LibraryChat";
import { Book, genres } from "@/lib/constants";

export default function LibraryClient({ books }: { books: Book[] }) {
  const [query, setQuery] = useState("");
  const [activeGenre, setActiveGenre] = useState<string>("All");

  const filteredBooks = books.filter((book) => {
    const matchesQuery = `${book.title} ${book.author}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesGenre = activeGenre === "All" || book.genre === activeGenre;
    return matchesQuery && matchesGenre;
  });

  return (
    <main className="min-h-[80vh] px-6 py-2 pt-4 max-w-7xl mx-auto md:mx-22.5 font-sans">
      {/* All books + search + genre filter */}
      <section className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <h1 className="text-2xl md:text-3xl font-heading text-foreground">
            Your Library
          </h1>

          <div className="relative">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title or author"
              className="text-sm pl-9 pr-3 py-1 border border-border rounded-xl w-full sm:w-72 bg-card"
            />
            <Search size={16} className="absolute left-3 top-2 text-muted-foreground" />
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
                  : "bg-card text-muted-foreground border-border hover:bg-muted"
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
            className="rounded-xl p-6 flex flex-col items-center justify-center border-2 border-dashed border-border cursor-pointer hover:bg-muted transition-colors text-foreground"
          >
            <div className="mb-3">
              <Plus />
            </div>
            <div className="font-medium text-sm">Add new book</div>
          </Link>
        </div>

        {filteredBooks.length === 0 && books.length > 0 && (
          <p className="text-sm text-muted-foreground text-center mb-10">
            No books match &ldquo;{query}&rdquo; in {activeGenre}.
          </p>
        )}

        {books.length === 0 && (
          <p className="text-sm text-muted-foreground text-center mb-10">
            Your library is empty. Add your first book to get started.
          </p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4 text-foreground">Ask your library</h2>
        <LibraryChat />
      </section>
    </main>
  );
}
