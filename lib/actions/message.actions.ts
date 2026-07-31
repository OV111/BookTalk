"use server";

import { auth } from "@clerk/nextjs/server";
import Message from "@/database/models/message.model";
import { connectToDatabase } from "@/database/mongoose";
import { serializeData } from "@/lib/utils";
import { IMessageSource } from "@/types/types";

export const getMessagesByBook = async (bookId: string) => {
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized", data: [] };

    await connectToDatabase();
    const messages = await Message.find({ clerkId: userId, bookId })
      .sort({ createdAt: 1 })
      .lean();

    return { success: true, data: serializeData(messages) };
  } catch (e) {
    console.error("[getMessagesByBook] failed:", e);
    return { success: false, error: String(e), data: [] };
  }
};

export const saveMessage = async (
  bookId: string,
  role: "user" | "assistant",
  content: string,
  sources?: IMessageSource[],
) => {
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    await connectToDatabase();
    const message = await Message.create({
      clerkId: userId,
      bookId,
      role,
      content,
      sources,
    });

    return { success: true, data: serializeData(message) };
  } catch (e) {
    console.error("[saveMessage] failed:", e);
    return { success: false, error: String(e) };
  }
};
