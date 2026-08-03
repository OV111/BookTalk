"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import Message from "@/database/models/message.model";
import { connectToDatabase } from "@/database/mongoose";
import { serializeData } from "@/lib/utils";
import { IMessageSource } from "@/types/types";

export const getMessagesByBook = async (bookId: string) => {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const userId = session?.user?.id;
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
    const session = await auth.api.getSession({ headers: await headers() });
    const userId = session?.user?.id;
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
