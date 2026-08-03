// Seeds real, fully-chattable books into MongoDB by fetching public-domain
// plain-text editions from Project Gutenberg and running them through the
// same pipeline as a normal user upload: text -> chunking -> embeddings ->
// Book + BookSegment docs, with the raw text stored in Blob as the "file".
//
// No manual downloads needed - everything in books.json is fetched by
// Gutenberg ebook id (see https://www.gutenberg.org, all public domain).
//
// Usage:
//   npm run seed:books
//
// Setup: see scripts/seed-books/README.md

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { put } from "@vercel/blob";
import { InferenceClient } from "@huggingface/inference";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MANIFEST_PATH = path.join(__dirname, "books.json");

const SEED_CLERK_ID = "system-seed";
const SEGMENT_SIZE = 500;
const OVERLAP_SIZE = 50;
const WORDS_PER_PAGE = 300; // artificial pagination for plain-text sources
const EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2";

const MONGODB_URI = process.env.MONGODB_URI;
const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;
const BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;

for (const [name, value] of Object.entries({
  MONGODB_URI,
  HUGGINGFACE_API_KEY,
  BLOB_READ_WRITE_TOKEN,
})) {
  if (!value) {
    console.error(`Missing ${name} env var.`);
    process.exit(1);
  }
}

// --- Mongoose models (mirrors database/models/*.model.ts) ---

const BookSchema = new mongoose.Schema(
  {
    clerkId: { type: String, required: true },
    title: { type: String, required: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    author: { type: String, required: true },
    genre: { type: String, default: "Uncategorized" },
    persona: { type: String },
    fileURL: { type: String, required: true },
    fileBlobKey: { type: String, required: true },
    coverURL: { type: String },
    coverBlobKey: { type: String },
    fileSize: { type: Number, required: true },
    totalSegments: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const BookSegmentSchema = new mongoose.Schema(
  {
    clerkId: { type: String, required: true },
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    content: { type: String, required: true },
    segmentIndex: { type: Number, required: true },
    pageNumber: { type: Number },
    wordCount: { type: Number, required: true },
    embedding: { type: [Number], default: undefined },
  },
  { timestamps: true },
);
BookSegmentSchema.index({ bookId: 1, segmentIndex: 1 }, { unique: true });

const Book = mongoose.models.Book || mongoose.model("Book", BookSchema);
const BookSegment =
  mongoose.models.BookSegment || mongoose.model("BookSegment", BookSegmentSchema);

// --- Helpers ---

function generateSlug(text) {
  return text
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Strips Project Gutenberg's license header/footer boilerplate, keeping
// only the actual book text between the standard start/end markers.
function stripGutenbergBoilerplate(raw) {
  const startMatch = raw.match(/\*\*\* START OF (THE|THIS) PROJECT GUTENBERG EBOOK[^*]*\*\*\*/i);
  const endMatch = raw.match(/\*\*\* END OF (THE|THIS) PROJECT GUTENBERG EBOOK[^*]*\*\*\*/i);
  const start = startMatch ? startMatch.index + startMatch[0].length : 0;
  const end = endMatch ? endMatch.index : raw.length;
  return raw.slice(start, end).trim();
}

// Breaks raw text into artificial "pages" of WORDS_PER_PAGE words each,
// since plain-text Gutenberg editions have no real page boundaries.
function paginate(text, wordsPerPage = WORDS_PER_PAGE) {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const pages = [];
  let pageNumber = 1;
  for (let i = 0; i < words.length; i += wordsPerPage) {
    pages.push({
      pageNumber: pageNumber++,
      text: words.slice(i, i + wordsPerPage).join(" "),
    });
  }
  return pages;
}

// Same sliding-window word-count chunking as lib/utils.ts#splitIntoSegments
function splitIntoSegments(pages, segmentSize = SEGMENT_SIZE, overlapSize = OVERLAP_SIZE) {
  const wordsWithPage = [];
  for (const page of pages) {
    const words = page.text.split(/\s+/).filter((w) => w.length > 0);
    for (const word of words) wordsWithPage.push({ word, pageNumber: page.pageNumber });
  }

  const segments = [];
  let segmentIndex = 0;
  let startIndex = 0;

  while (startIndex < wordsWithPage.length) {
    const endIndex = Math.min(startIndex + segmentSize, wordsWithPage.length);
    const slice = wordsWithPage.slice(startIndex, endIndex);
    const text = slice.map((w) => w.word).join(" ");
    const pageNumber = slice[0]?.pageNumber ?? pages[0]?.pageNumber ?? 1;

    segments.push({ text, segmentIndex, pageNumber, wordCount: slice.length });
    segmentIndex++;

    if (endIndex >= wordsWithPage.length) break;
    startIndex += segmentSize - overlapSize;
  }

  return segments;
}

async function fetchGutenbergText(gutenbergId) {
  const urls = [
    `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.txt`,
    `https://www.gutenberg.org/files/${gutenbergId}/${gutenbergId}-0.txt`,
    `https://www.gutenberg.org/files/${gutenbergId}/${gutenbergId}.txt`,
  ];
  for (const url of urls) {
    const res = await fetch(url);
    if (res.ok) return res.text();
  }
  throw new Error(`Could not fetch Gutenberg text for id ${gutenbergId}`);
}

let hfClient;
function getHfClient() {
  if (!hfClient) hfClient = new InferenceClient(HUGGINGFACE_API_KEY);
  return hfClient;
}

function meanPool(tokenVectors) {
  const dims = tokenVectors[0].length;
  const pooled = new Array(dims).fill(0);
  for (const vec of tokenVectors) for (let i = 0; i < dims; i++) pooled[i] += vec[i];
  return pooled.map((sum) => sum / tokenVectors.length);
}

async function generateEmbedding(text) {
  const output = await getHfClient().featureExtraction({
    model: EMBEDDING_MODEL,
    inputs: text,
    provider: "hf-inference",
  });
  if (Array.isArray(output[0])) return meanPool(output);
  return output;
}

async function generateEmbeddings(texts) {
  const BATCH_SIZE = 5;
  const results = [];
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    results.push(...(await Promise.all(batch.map(generateEmbedding))));
  }
  return results;
}

function placeholderCoverSvg(title, author) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="720">
  <rect width="480" height="720" fill="#f8f4e9"/>
  <foreignObject x="32" y="260" width="416" height="200">
    <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:sans-serif;text-align:center;color:#333;">
      <div style="font-size:28px;font-weight:bold;">${esc(title)}</div>
      <div style="font-size:18px;margin-top:12px;color:#666;">${esc(author)}</div>
    </div>
  </foreignObject>
</svg>`;
}

// --- Main ---

async function seedBook({ gutenbergId, title, author, genre }) {
  const slug = generateSlug(title);
  const existing = await Book.findOne({ slug }).lean();
  if (existing) {
    console.log(`Skipping "${title}" (already exists)`);
    return;
  }

  console.log(`Seeding "${title}" (Gutenberg #${gutenbergId})...`);

  const rawText = await fetchGutenbergText(gutenbergId);
  const bookText = stripGutenbergBoilerplate(rawText);

  const textBlob = await put(`seed/${slug}.txt`, bookText, {
    access: "public",
    contentType: "text/plain",
    token: BLOB_READ_WRITE_TOKEN,
  });

  const coverSvg = placeholderCoverSvg(title, author);
  const coverBlob = await put(`seed/${slug}-cover.svg`, coverSvg, {
    access: "public",
    contentType: "image/svg+xml",
    token: BLOB_READ_WRITE_TOKEN,
  });

  const pages = paginate(bookText);
  const segments = splitIntoSegments(pages);
  const embeddings = await generateEmbeddings(segments.map((s) => s.text));

  const book = await Book.create({
    clerkId: SEED_CLERK_ID,
    title,
    author,
    slug,
    genre: genre ?? "Uncategorized",
    fileURL: textBlob.url,
    fileBlobKey: textBlob.pathname,
    coverURL: coverBlob.url,
    coverBlobKey: coverBlob.pathname,
    fileSize: Buffer.byteLength(bookText, "utf-8"),
    totalSegments: segments.length,
  });

  await BookSegment.insertMany(
    segments.map(({ text, segmentIndex, pageNumber, wordCount }, i) => ({
      clerkId: SEED_CLERK_ID,
      bookId: book._id,
      content: text,
      segmentIndex,
      pageNumber,
      wordCount,
      embedding: embeddings[i],
    })),
  );

  console.log(`  -> ${segments.length} segments indexed for "${title}"`);
}

async function main() {
  const manifest = JSON.parse(await readFile(MANIFEST_PATH, "utf-8"));
  if (manifest.length === 0) {
    console.error("books.json is empty - add at least one entry.");
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI, { dbName: "booktalk" });
  console.log("Connected to MongoDB");

  for (const entry of manifest) {
    await seedBook(entry);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
