import { model, Schema, models } from "mongoose";
import { IMessage } from "@/types/types";

const MessageSchema = new Schema<IMessage>(
  {
    clerkId: { type: String, required: true, index: true },
    bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    sources: [
      {
        _id: false,
        segmentIndex: { type: Number, required: true },
        pageNumber: { type: Number },
      },
    ],
  },
  { timestamps: true },
);

MessageSchema.index({ bookId: 1, createdAt: 1 });

const Message = models.Message || model<IMessage>("Message", MessageSchema);

export default Message;
