import Link from "next/link";
import { Search } from "lucide-react";
import BookCard from "./BookCard";
import { getTrendingBooks } from "@/lib/actions/book.actions";

const TrendedBooks = async () => {
  const result = await getTrendingBooks(8);
  const books = result.data ?? [];

  if (books.length === 0) return null;

  return (
    <section className="mb-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
        <h2 className="text-xl font-semibold">Trending books</h2>

        <div className="relative w-full sm:w-auto">
          <input
            placeholder="Search books"
            className="w-full sm:w-auto pl-9 px-3 py-2 border rounded-xl"
          />
          <Search size={16} className="absolute left-3 top-3 text-gray-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {books.map((book) => (
          <Link href={`/books/${book.slug}`} key={book._id}>
            <BookCard book={book} />
          </Link>
        ))}
      </div>
    </section>
  );
};

export default TrendedBooks;
