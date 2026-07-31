"use client";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BookCard from "./BookCard";
import { Book } from "@/lib/constants";

export default function RecentBooks({ books }: { books: Book[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section className="mb-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
        <h2 className="text-xl font-semibold">Recent books</h2>

        <div className="relative w-full sm:w-auto">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books"
            className="w-full sm:w-auto pl-9 px-3 py-2 border rounded-xl"
          />
          <Search size={16} className="absolute left-3 top-3 text-gray-400" />
        </div>
      </div>

      {books.length === 0 ? (
        <p className="text-sm text-muted-foreground mb-4">
          You haven&apos;t added any books yet. Add your first one to see it
          here.
        </p>
      ) : filteredBooks.length === 0 ? (
        <p className="text-sm text-muted-foreground mb-4">
          No books match &ldquo;{query}&rdquo;.
        </p>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {filteredBooks.map((book) => (
          <Link href={`/books/${book.slug}`} key={book._id}>
            <BookCard book={book} />
          </Link>
        ))}

        <div
          onClick={() => router.push("/books/new")}
          className="rounded-xl p-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
        >
          <div className="mb-3">
            <Plus />
          </div>
          <div className="font-medium text-sm">Add new book</div>
        </div>
      </div>
    </section>
  );
}
