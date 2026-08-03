import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ArrowLeft, BookOpen, Mic } from "lucide-react";
import Link from "next/link";
import {
  getBookBySlug,
  getBookDescription,
  incrementBookView,
} from "@/lib/actions/book.actions";
import BookChat from "@/components/home/BookChat";
import VoiceChat from "@/components/home/VoiceChat";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function BookPage({ params }: Props) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in");
  const { slug } = await params;
  const result = await getBookBySlug(slug);

  if (!result.success || !result.data) notFound();

  const book = result.data;
  await incrementBookView(book._id);
  const descriptionResult = await getBookDescription(
    book._id,
    book.title,
    book.author,
  );
  const description = descriptionResult.data;

  return (
    <main className="min-h-[80vh] px-4 py-2 pt-4 max-w-9xl mx-auto md:mx-20 font-sans">
      <div className="flex flex-col lg:flex-row gap-10">
        <div className="lg:w-1/2 shrink-0">
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Library
          </Link>
          <div className="flex flex-col sm:flex-row">
            <div>
              <div className="w-40 h-60 sm:w-48 sm:h-72 lg:w-56 lg:h-80 rounded-xl shadow-lg flex items-center justify-center overflow-hidden bg-muted mx-auto sm:mx-0">
                {book.coverURL && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={book.coverURL}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
            <div className="mt-4 sm:mt-0 sm:mx-4">
              <h1 className="text-2xl   font-bold text-foreground leading-tight">
                {book.title}
              </h1>
              <p className="text-muted-foreground text-lg">{book.author}</p>
              {description && (
                <p className="text-muted-foreground/90 mt-3 text-sm leading-relaxed">
                  {description}
                </p>
              )}
            </div>
          </div>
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

        <div className="flex-1 min-w-0 mt-12">
          <section className="mb-6">
            <h2 className="text-xl font-semibold mb-4">Talk to this book</h2>
            <VoiceChat book={book} />
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4 text-foreground">
              Ask this book
            </h2>
            <BookChat bookId={book._id} />
          </section>
        </div>
      </div>
    </main>
  );
}
