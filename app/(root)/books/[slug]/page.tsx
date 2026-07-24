import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getBookBySlug } from "@/lib/actions/book.actions";
import BookChat from "@/components/home/BookChat";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function BookPage({ params }: Props) {
  await auth.protect();
  const { slug } = await params;
  const result = await getBookBySlug(slug);

  if (!result.success || !result.data) notFound();

  const book = result.data;

  return (
    <main className="min-h-[80vh] px-6 py-8 pt-24 max-w-3xl mx-auto font-sans">
      <div className="mb-6 flex gap-4 items-start">
        {book.coverURL && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={book.coverURL}
            alt={book.title}
            className="w-24 rounded-lg shadow"
          />
        )}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{book.title}</h1>
          <p className="text-gray-500 mt-1">{book.author}</p>
          <p className="text-xs text-gray-400 mt-1">{book.totalSegments} segments indexed</p>
        </div>
      </div>

      <BookChat bookId={book._id} />
    </main>
  );
}
