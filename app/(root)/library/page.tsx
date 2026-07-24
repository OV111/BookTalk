import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getBooksByUser } from "@/lib/actions/book.actions";
import LibraryClient from "./LibraryClient";

export default async function LibraryPage() {
  const {userId} = await auth();
  if(!userId) redirect("/sign-in");
  const result = await getBooksByUser(userId);
  const books = result.success ? result.data : [];

  return <LibraryClient books={books} />;
}
