import { Mic } from "lucide-react";
import { Book } from "@/lib/constants";

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  // Safe fallback calculation for the bounciness/progress bar width based on ID
  const displayProgress = Math.min(Number(book._id) * 12, 100);

  return (
    <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm flex flex-col justify-between">
      <div>
        {/* Book Cover Container */}
        <div 
          className="h-44 rounded-md flex items-center justify-center mb-3 overflow-hidden shadow-inner"
          style={{ backgroundColor: book.coverColor || "#f3f4f6" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={book.coverURL} 
            alt={book.title} 
            className="w-24 h-36 object-cover rounded shadow-md transform hover:scale-105 transition-transform duration-200"
          />
        </div>

        {/* Book Details */}
        <div className="font-semibold text-gray-950 line-clamp-1">{book.title}</div>
        <div className="text-xs text-gray-500 mb-2">{book.author}</div>
      </div>

      <div>
        {/* Progress Track */}
        <div className="mt-2">
          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 rounded-full"
              style={{ width: `${displayProgress}%` }}
            />
          </div>
        </div>

        {/* Persona Badge */}
        <div className="mt-3 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-full font-medium">
            <Mic size={12} className="text-gray-500" />
            Persona: Author
          </span>
        </div>
      </div>
    </div>
  );
}