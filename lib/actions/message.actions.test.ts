import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));

vi.mock("@/database/mongoose", () => ({
  connectToDatabase: vi.fn(),
}));

vi.mock("@/database/models/message.model", () => ({
  default: { find: vi.fn(), create: vi.fn() },
}));

import { auth } from "@/lib/auth";
import Message from "@/database/models/message.model";
import { getMessagesByBook, saveMessage } from "./message.actions";

describe("getMessagesByBook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns Unauthorized when there is no signed-in user", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null as never);

    const result = await getMessagesByBook("book1");

    expect(result).toEqual({ success: false, error: "Unauthorized", data: [] });
  });

  it("scopes the query to the signed-in user and given book", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    const sort = vi.fn().mockReturnValue({
      lean: () => Promise.resolve([{ role: "user", content: "hi" }]),
    });
    vi.mocked(Message.find).mockReturnValue({ sort } as never);

    const result = await getMessagesByBook("book1");

    expect(Message.find).toHaveBeenCalledWith({
      clerkId: "user_123",
      bookId: "book1",
    });
    expect(result).toEqual({
      success: true,
      data: [{ role: "user", content: "hi" }],
    });
  });
});

describe("saveMessage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns Unauthorized when there is no signed-in user", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null as never);

    const result = await saveMessage("book1", "user", "hi");

    expect(result).toEqual({ success: false, error: "Unauthorized" });
  });

  it("creates a message tagged with the signed-in user's clerkId", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as never);
    vi.mocked(Message.create).mockResolvedValue({
      clerkId: "user_123",
      bookId: "book1",
      role: "assistant",
      content: "answer",
    } as never);

    const result = await saveMessage("book1", "assistant", "answer", [
      { segmentIndex: 0, pageNumber: 1 },
    ]);

    expect(Message.create).toHaveBeenCalledWith({
      clerkId: "user_123",
      bookId: "book1",
      role: "assistant",
      content: "answer",
      sources: [{ segmentIndex: 0, pageNumber: 1 }],
    });
    expect(result.success).toBe(true);
  });
});
