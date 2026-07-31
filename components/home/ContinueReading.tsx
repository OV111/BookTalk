import Link from "next/link";
import { Play } from "lucide-react";
import { Book } from "@/lib/constants";

export default function ContinueReading({ book }: { book: Book | null }) {
  if (!book) return null;

  return (
    <section className="mb-4">
      <div className="bg-white rounded-xl p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <div className="text-sm text-gray-500">
            Continue where you left off
          </div>

          <div className="mt-1 text-lg font-semibold">{book.title}</div>

          <div className="text-sm text-gray-600">by {book.author}</div>
        </div>

        <Link href={`/books/${book.slug}`}>
          <button className="inline-flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-xl cursor-pointer">
            <Play size={16} />
            Resume
          </button>
        </Link>
      </div>
    </section>
  );
}
