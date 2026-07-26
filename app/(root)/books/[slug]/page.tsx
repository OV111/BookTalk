import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { ArrowLeft, BookOpen, Mic } from "lucide-react";
import Link from "next/link";
import { getBookBySlug } from "@/lib/actions/book.actions";
import BookChat from "@/components/home/BookChat";
import VoiceChat from "@/components/home/VoiceChat";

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
    <main className="min-h-[80vh] px-6 py-2 pt-4 max-w-5xl mx-auto font-sans">
      <Link
        href="/library"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to library
      </Link>

      <div className="mb-10 flex flex-col sm:flex-row gap-8 items-start">
        <div className="w-48 h-72 sm:w-56 sm:h-80 rounded-xl shadow-lg flex items-center justify-center overflow-hidden shrink-0 mx-auto sm:mx-0 bg-muted">
          {book.coverURL && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={book.coverURL}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="flex-1 pt-2">
          <h1 className="text-3xl sm:text-4xl font-heading font-bold text-foreground leading-tight">
            {book.title}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">{book.author}</p>

          <div className="flex flex-wrap gap-2 mt-5">
            {book.genre && (
              <span className="inline-flex items-center gap-1 bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 rounded-full text-sm font-medium">
                {book.genre}
              </span>
            )}
            <span className="inline-flex items-center gap-1 bg-muted border border-border px-3 py-1.5 rounded-full text-sm font-medium text-muted-foreground">
              <Mic size={14} />
              Persona: {book.persona || "Author"}
            </span>
            <span className="inline-flex items-center gap-1 bg-muted border border-border px-3 py-1.5 rounded-full text-sm font-medium text-muted-foreground">
              <BookOpen size={14} />
              {book.totalSegments} segments indexed
            </span>
          </div>
        </div>
      </div>

      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4 text-foreground">Talk to this book</h2>
        <VoiceChat book={book} />
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4 text-foreground">Ask this book</h2>
        <BookChat bookId={book._id} />
      </section>
    </main>
  );
}
