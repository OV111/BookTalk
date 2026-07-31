export interface Book {
  _id: string;
  title: string;
  author: string;
  slug: string;
  coverURL: string;
  coverColor?: string;
  genre?: string;
  trending?: boolean;
  recommended?: boolean;
}

export const genres = [
  "Philosophy",
  "Self-Development",
  "Fantasy",
  "Science Fiction",
  "Psychology",
  "Business",
  "History",
  "Science",
  "Biography",
] as const;

export const sampleBooks: Book[] = [
  {
    _id: "1",
    title: "Brave New World",
    author: "Aldous Huxley",
    slug: "brave-new-world",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780060850524-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Science Fiction",
    trending: true,
  },
  {
    _id: "2",
    title: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    slug: "rich-dad-poor-dad",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Business & Finance",
    recommended: true,
  },
  {
    _id: "3",
    title: "Deep Work",
    author: "Cal Newport",
    slug: "deep-work",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Self-Development",
    trending: true,
    recommended: true,
  },
  {
    _id: "4",
    title: "Atomic Habits",
    author: "James Clear",
    slug: "atomic-habits",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Self-Development",
    trending: true,
    recommended: true,
  },
  {
    _id: "5",
    title: "The Four Agreements",
    author: "Don Miguel Ruiz",
    slug: "the-four-agreements",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781878424310-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Philosophy",
  },
  {
    _id: "6",
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    slug: "sapiens",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
    coverColor: "#f8f4e9",
    genre: "History",
    trending: true,
    recommended: true,
  },
  {
    _id: "7",
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    slug: "thinking-fast-and-slow",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Psychology",
    recommended: true,
  },
  {
    _id: "8",
    title: "The Alchemist",
    author: "Paulo Coelho",
    slug: "the-alchemist",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Literary Fiction",
    trending: true,
  },
  {
    _id: "9",
    title: "The Psychology of Money",
    author: "Morgan Housel",
    slug: "the-psychology-of-money",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Business & Finance",
  },
  {
    _id: "10",
    title: "1984",
    author: "George Orwell",
    slug: "1984",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Science Fiction",
  },
  {
    _id: "11",
    title: "Getting Things Done",
    author: "David Allen",
    slug: "getting-things-done",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780143126560-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Self-Development",
  },
  {
    _id: "12",
    title: "Educated",
    author: "Tara Westover",
    slug: "educated",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780399590504-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Biography",
  },
  {
    _id: "13",
    title: "Fourth Wing",
    author: "Rebecca Yarros",
    slug: "fourth-wing",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781649374042-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Fantasy",
    trending: true,
  },
  {
    _id: "14",
    title: "Project Hail Mary",
    author: "Andy Weir",
    slug: "project-hail-mary",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780593135204-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Science Fiction",
    trending: true,
  },
  {
    _id: "15",
    title: "Outlive",
    author: "Peter Attia",
    slug: "outlive",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780593236598-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Science",
    trending: true,
  },
  {
    _id: "16",
    title: "The Anxious Generation",
    author: "Jonathan Haidt",
    slug: "the-anxious-generation",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780593655030-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Psychology",
    trending: true,
  },
  {
    _id: "17",
    title: "Same as Ever",
    author: "Morgan Housel",
    slug: "same-as-ever",
    coverURL: "https://covers.openlibrary.org/b/isbn/9780593332702-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Business",
    trending: true,
  },
  {
    _id: "18",
    title: "Elon Musk",
    author: "Walter Isaacson",
    slug: "elon-musk",
    coverURL: "https://covers.openlibrary.org/b/isbn/9781982181284-L.jpg",
    coverColor: "#f8f4e9",
    genre: "Biography",
    trending: true,
  },
];

export const trendingBooks: Book[] = sampleBooks.filter(
  (book) => book.trending,
);

export const recommendedBooks: Book[] = sampleBooks.filter(
  (book) => book.recommended,
);

export const voices = [
  {
    id: "adam",
    label: "Adam",
    desc: "Engaging, Friendly and Bright",
    elevenLabsVoiceId: "s3TPKV1kjDlVtZbl4Ksh",
  },
  {
    id: "jessica",
    label: "Jessica Anne Bogart",
    desc: "Chatty and Friendly",
    elevenLabsVoiceId: "g6xIsTj2HwM6VR4iXFCw",
  },
  {
    id: "elise",
    label: "Elise",
    desc: "Warm, Natural and Engaging",
    elevenLabsVoiceId: "EST9Ui6982FZPSi7gCHi",
  },
  {
    id: "chris",
    label: "Chris Anthony",
    desc: "Natural, Conversational, Grounded and Friendly male voice.",
    elevenLabsVoiceId: "uKGPYP2uuyRQv8SeFre0",
  },
  {
    id: "monika",
    label: "Monika Sogam",
    desc: "Numbers & Data Voice Bot",
    elevenLabsVoiceId: "C3aqZfd4M0h7Ys5tWGIS",
  },
];

export const DEFAULT_VOICE = "adam";

export const ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID ?? "";

export const getVoiceById = (id: string) =>
  voices.find((v) => v.id === id) ??
  voices.find((v) => v.id === DEFAULT_VOICE)!;
