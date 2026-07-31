"use client";

import { BookOpen, Layers, Mic, Clock } from "lucide-react";
import { formatDuration } from "@/lib/utils";

interface GenreBreakdown {
  genre: string;
  count: number;
}

interface RecentBook {
  _id: string;
  title: string;
  author: string;
  genre: string;
  createdAt: string;
}

interface Stats {
  totalBooks: number;
  totalSegments: number;
  genreBreakdown: GenreBreakdown[];
  totalVoiceSessions: number;
  totalVoiceSeconds: number;
  recentBooks: RecentBook[];
}

const statCards = [
  {
    key: "totalBooks" as const,
    label: "Books uploaded",
    icon: BookOpen,
  },
  {
    key: "totalSegments" as const,
    label: "Segments processed",
    icon: Layers,
  },
  {
    key: "totalVoiceSessions" as const,
    label: "Voice sessions",
    icon: Mic,
  },
];

export default function StatsClient({ stats }: { stats: Stats }) {
  const maxGenreCount = Math.max(
    1,
    ...stats.genreBreakdown.map((g) => g.count),
  );

  return (
    <main className="min-h-[80vh] px-6 py-2 pt-4 max-w-7xl mx-auto md:mx-22.5 font-sans">
      <h1 className="text-2xl md:text-3xl font-heading text-foreground mb-6">
        Your Stats
      </h1>

      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {statCards.map(({ key, label, icon: Icon }) => (
          <div
            key={key}
            className="rounded-xl p-5 border border-border shadow-sm flex flex-col gap-2"
          >
            <div className="text-muted-foreground">
              <Icon size={20} />
            </div>
            <div className="text-2xl font-semibold text-foreground">
              {stats[key]}
            </div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </div>
        ))}

        <div className="rounded-xl p-5 border border-border shadow-sm flex flex-col gap-2">
          <div className="text-muted-foreground">
            <Clock size={20} />
          </div>
          <div className="text-2xl font-semibold text-foreground">
            {formatDuration(stats.totalVoiceSeconds)}
          </div>
          <div className="text-xs text-muted-foreground">Voice chat time</div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-lg font-semibold mb-4 text-foreground">
            Books by genre
          </h2>
          {stats.genreBreakdown.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No books yet — add one to see your genre breakdown.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {stats.genreBreakdown.map(({ genre, count }) => (
                <li key={genre}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground">{genre}</span>
                    <span className="text-muted-foreground">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-sky-600 rounded-full"
                      style={{ width: `${(count / maxGenreCount) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4 text-foreground">
            Recently added
          </h2>
          {stats.recentBooks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Your library is empty. Add your first book to get started.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {stats.recentBooks.map((book) => (
                <li
                  key={book._id}
                  className="rounded-xl p-3 border border-border shadow-sm flex justify-between items-center"
                >
                  <div>
                    <div className="font-medium text-sm text-foreground">
                      {book.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {book.author}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(book.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
