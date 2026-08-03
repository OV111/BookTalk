import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getBooksByUser } from "@/lib/actions/book.actions";
import LibraryClient from "./LibraryClient";

export default async function LibraryPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in");
  const result = await getBooksByUser(session.user.id);
  const books = result.success ? result.data : [];

  return <LibraryClient books={books} />;
}
