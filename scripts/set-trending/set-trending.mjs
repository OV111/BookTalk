// Marks an already-uploaded book (by slug) as trending or not, by flipping
// Book.isTrending directly in MongoDB. Doesn't touch files/Blob/segments -
// the book must already exist (i.e. uploaded normally through the app).
//
// Usage:
//   node scripts/set-trending/set-trending.mjs <slug> [on|off]
//   node scripts/set-trending/set-trending.mjs list

import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI env var.");
  process.exit(1);
}

// Mirrors database/models/book.model.ts
const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    author: { type: String, required: true },
    isTrending: { type: Boolean, default: false },
  },
  { timestamps: true, strict: false },
);

const Book = mongoose.models.Book || mongoose.model("Book", BookSchema);

async function main() {
  const [, , arg1, arg2] = process.argv;

  if (!arg1) {
    console.error("Usage: node scripts/set-trending/set-trending.mjs <slug> [on|off]");
    console.error("       node scripts/set-trending/set-trending.mjs list");
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI, { dbName: "booktalk" });
  console.log("Connected to MongoDB");

  if (arg1 === "list") {
    const trending = await Book.find({ isTrending: true }).select("title slug author").lean();
    if (trending.length === 0) {
      console.log("No books are currently marked trending.");
    } else {
      console.log("Trending books:");
      for (const b of trending) console.log(`  - ${b.title} (${b.slug})`);
    }
    await mongoose.disconnect();
    return;
  }

  const slug = arg1;
  const shouldBeTrending = arg2 !== "off";

  const book = await Book.findOne({ slug });
  if (!book) {
    console.error(`No book found with slug "${slug}". Has it been uploaded yet?`);
    await mongoose.disconnect();
    process.exit(1);
  }

  book.isTrending = shouldBeTrending;
  await book.save();

  console.log(
    `"${book.title}" is now ${shouldBeTrending ? "marked as trending" : "no longer trending"}.`,
  );

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
