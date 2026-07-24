import Link from "next/link";
import BookCard from "./BookCard";
import { trendingBooks } from "@/lib/constants";

const TrendedBooks = () => {
  const books = trendingBooks.slice(0, 8);

  return (
    <section className="mb-6">
      <h2 className="text-xl text-bold mb-4">Trending books</h2>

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
