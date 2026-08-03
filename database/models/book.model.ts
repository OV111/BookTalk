import { model, Schema, models } from "mongoose";
import { IBook } from "@/types/types";

const BookSchema = new Schema<IBook>(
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
    isTrending: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const Book = models.Book || model<IBook>("Book", BookSchema);

export default Book;
