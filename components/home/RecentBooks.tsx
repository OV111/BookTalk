"use client";
import { Plus, Search } from "lucide-react";
import BookCard from "./BookCard";
import { sampleBooks } from "@/lib/constants";
import {useRouter} from "next/navigation";

export default function RecentBooks() {
  const router = useRouter();

  return (
    <section className="mb-6">
      <div className="flex justify-between mb-4">
        <h2 className="text-xl  font-semibold">Recent books</h2>

        <div className="relative">
          <input
            placeholder="Search books"
            className="pl-9 px-3 py-2 border rounded-xl"
          />
          <Search size={16} className="absolute left-3 top-3 text-gray-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {sampleBooks.map((book) => (
          <BookCard key={book._id} book={book} />
        ))}

        <div className="rounded-xl p-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
          <div className="mb-3">
            <Plus />
          </div>
          <div
            className="font-medium text-sm"
            onClick={() => {
              router.push("/books/new");
            }}
          >
            Add new book
          </div>
        </div>
      </div>
    </section>
  );
}
