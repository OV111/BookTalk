// Seeds sample books into MongoDB for a given Clerk user.
//
// Usage:
//   node --env-file=.env.local scripts/seed-library.mjs <clerkId>
//
// Find your Clerk user id by logging into the app and checking the
// Clerk dashboard (Users tab), or by logging `userId` from `auth()`
// in any server component/route while signed in.

import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
const clerkId = process.argv[2];

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI env var.");
  process.exit(1);
}

if (!clerkId) {
  console.error("Usage: node --env-file=.env.local scripts/seed-library.mjs <clerkId>");
  process.exit(1);
}

const BookSchema = new mongoose.Schema(
  {
    clerkId: { type: String, required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    author: { type: String, required: true },
    genre: { type: String, default: "Uncategorized" },
    persona: { type: String },
    fileURL: { type: String, required: true },
    fileBlobKey: { type: String, required: true },
    coverURL: { type: String },
    coverBlobKey: { type: String },
    fileSize: { type: Number, required: true },
    totalSegments: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const Book = mongoose.models.Book || mongoose.model("Book", BookSchema);

const sampleBooks = [
  {
    title: "Brave New World",
    author: "Aldous Huxley",
    slug: "brave-new-world",
    genre: "Science Fiction",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780060850524-L.jpg",
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    slug: "atomic-habits",
    genre: "Self-Development",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
  },
  {
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    slug: "sapiens-a-brief-history-of-humankind",
    genre: "History",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    slug: "deep-work",
    genre: "Self-Development",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg",
  },
  {
    title: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    slug: "rich-dad-poor-dad",
    genre: "Business",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg",
  },
  {
    title: "The Four Agreements",
    author: "Don Miguel Ruiz",
    slug: "the-four-agreements",
    genre: "Philosophy",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781878424310-L.jpg",
  },
  {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    slug: "thinking-fast-and-slow",
    genre: "Psychology",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg",
  },
  {
    title: "Steve Jobs",
    author: "Walter Isaacson",
    slug: "steve-jobs",
    genre: "Biography",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781451648539-L.jpg",
  },
];

async function seed() {
  await mongoose.connect(MONGODB_URI, { dbName: "booktalk" });
  console.log("Connected to MongoDB");

  for (const book of sampleBooks) {
    await Book.findOneAndUpdate(
      { slug: book.slug },
      {
        ...book,
        clerkId,
        fileURL: `https://placeholder.local/${book.slug}.pdf`,
        fileBlobKey: `seed/${book.slug}`,
        fileSize: 1_000_000,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    console.log(`Seeded "${book.title}" for user ${clerkId}`);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
