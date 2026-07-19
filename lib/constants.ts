export interface Book {
  _id: string;
  title: string;
  author: string;
  slug: string;
  coverURL: string;
  coverColor: string;
}

export const sampleBooks: Book[] = [
  {
    _id: "1",
    title: "Brave New World",
    author: "Aldous Huxley",
    slug: "brave-new-world",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780060850524-L.jpg",
    coverColor: "#f8f4e9",
  },
  {
    _id: "2",
    title: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    slug: "rich-dad-poor-dad",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg",
    coverColor: "#f8f4e9",
  },
  {
    _id: "3",
    title: "Deep Work",
    author: "Cal Newport",
    slug: "deep-work",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg",
    coverColor: "#f8f4e9",
  },
  {
    _id: "4",
    title: "Atomic Habits",
    author: "James Clear",
    slug: "atomic-habits",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
    coverColor: "#f8f4e9",
  },
  {
    _id: "5",
    title: "The Four Agreements",
    author: "Don Miguel Ruiz",
    slug: "the-four-agreements",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781878424310-L.jpg",
    coverColor: "#f8f4e9",
  },
  {
    _id: "6",
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    slug: "sapiens",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
    coverColor: "#f8f4e9",
  },
  {
    _id: "7",
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    slug: "thinking-fast-and-slow",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg",
    coverColor: "#f8f4e9",
  },
  {
    _id: "8",
    title: "The Alchemist",
    author: "Paulo Coelho",
    slug: "the-alchemist",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
    coverColor: "#f8f4e9",
  },
];

export const voices = [
  {
    id: "dave",
    label: "Dave",
    desc: "Young male, British-Essex, casual & conversational",
  },
  {
    id: "daniel",
    label: "Daniel",
    desc: "Middle-aged male, British, authoritative but warm",
  },
  { id: "chris", label: "Chris", desc: "Male, casual & easy-going" },
  {
    id: "rachel",
    label: "Rachel",
    desc: "Young female, American, calm & clear",
  },
  {
    id: "sarah",
    label: "Sarah",
    desc: "Young female, American, soft & approachable",
  },
];

export const DEFAULT_VOICE = "rachel";