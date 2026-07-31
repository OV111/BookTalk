import { getMessagesByBook } from "@/lib/actions/message.actions";
import LibraryChat from "./LibraryChat";

export default async function BookChat({ bookId }: { bookId: string }) {
  const result = await getMessagesByBook(bookId);
  const initialMessages = result.success ? result.data : [];

  return <LibraryChat bookId={bookId} initialMessages={initialMessages} />;
}
