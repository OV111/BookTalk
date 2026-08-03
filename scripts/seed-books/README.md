# Seeding real trending books

This fetches public-domain books directly from Project Gutenberg by ebook
id and runs them through the real pipeline (chunking, embeddings), creating
fully chattable `Book` docs that behave exactly like a normal user upload
and compete in trending alongside real uploads. No manual downloads needed.

## Setup

Edit `scripts/seed-books/books.json` — one entry per book, using the
book's Project Gutenberg ebook id (find it on the book's gutenberg.org page,
e.g. `gutenberg.org/ebooks/1342` -> id `1342`):

```json
{
  "gutenbergId": 1342,
  "title": "Pride and Prejudice",
  "author": "Jane Austen",
  "genre": "Literary Fiction"
}
```

Only use public-domain books (anything on Project Gutenberg qualifies) —
this script is not meant for copyrighted/commercial titles.

## Run

```
npm run seed:books
```

Requires `MONGODB_URI`, `BLOB_READ_WRITE_TOKEN`, and `HUGGINGFACE_API_KEY`
in `.env.local` (same vars the app already uses).

Seed books are owned by a fixed system clerkId (`system-seed`) so they don't
count against any real user's plan limits, but otherwise work identically to
a normal upload — they start at `viewCount: 0` and become "trending" as
users open/chat with them.
