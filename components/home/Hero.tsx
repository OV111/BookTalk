import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import globe from "@/app/assets/globe_illustration.png";

export default function Hero() {
  return (
    <section className="mb-6">
      <div
        style={{ backgroundColor: "#F3E3C5" }}
        className="rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6"
      >
        <div className="flex-1">
          <h1 className="text-3xl md:text-4xl font-serif text-gray-900">
            Your Library
          </h1>

          <p className="mt-3 text-gray-700 max-w-100">
            Convert your books into interactive AI conversations. Listen, learn,
            and discuss your favorite reads.
          </p>

          <Link href="/books/new">
          <button  className="mt-6 inline-flex items-center gap-2 bg-card text-foreground border border-border px-4 py-2 rounded-xl cursor-pointer hover:bg-muted transition-colors">
            <Plus size={16} />
            Add new book
          </button>
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
          <div className="w-64 h-38 md:w-80 md:h-40 relative">
            <Image
              src={globe}
              alt="Globe and books illustration"
              fill
              sizes="(min-width: 768px) 320px, 256px"
              className="object-contain"
              priority
            />
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm w-56 border border-gray-100">
            <ol className="space-y-3">
              {[
                ["Upload PDF", "Add your book file"],
                ["AI processing", "We analyze the content"],
                ["Voice chat", "Discuss with AI"],
              ].map(([title, desc], index) => (
                <li key={title} className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center text-sm">
                    {index + 1}
                  </div>

                  <div>
                    <div className="text-sm font-medium">{title}</div>

                    <div className="text-xs text-gray-500">{desc}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
