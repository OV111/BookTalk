import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import Hero from "@/components/home/Hero";
import ContinueReading from "@/components/home/ContinueReading";
import RecentBooks from "@/components/home/RecentBooks";
import TrendedBooks from "@/components/home/TrendedBooks";
import LibraryChat from "@/components/home/LibraryChat";
import { getBooksByUser } from "@/lib/actions/book.actions";
import { Book } from "@/lib/constants";

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  const userId = session?.user?.id;

  let books: Book[] = [];
  if (userId) {
    const result = await getBooksByUser(userId);
    books = result.success ? result.data : [];
  }

  const mostRecentBook = books[0] ?? null;

  return (
    <main className="min-h-[80vh] px-6 py-8 pt-14 max-w-7xl mx-auto font-sans">
      <Hero />
      {userId && <ContinueReading book={mostRecentBook} />}
      <TrendedBooks />
      {userId && <RecentBooks books={books} />}
      <LibraryChat />
    </main>
  );
}
