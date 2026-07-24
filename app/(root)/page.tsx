import Hero from "@/components/home/Hero";
import Stats from "@/components/home/Stats";
import ContinueReading from "@/components/home/ContinueReading";
import RecentBooks from "@/components/home/RecentBooks";
import TrendedBooks from "@/components/home/TrendedBooks";
import LibraryChat from "@/components/home/LibraryChat";

export default function Home() {
  return (
    <main className="min-h-[80vh] px-6 py-8 pt-24 max-w-7xl mx-auto font-sans">
      <Hero />
      <Stats />
      <ContinueReading />
      <TrendedBooks />
      <RecentBooks />
      <LibraryChat />
    </main>
  );
}
