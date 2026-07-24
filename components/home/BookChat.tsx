import LibraryChat from "./LibraryChat";

export default function BookChat({ bookId }: { bookId: string }) {
  return <LibraryChat bookId={bookId} />;
}
