import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import UploadForm from "@/components/home/UploadForm";

export default async function NewBook() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in");

  return (
    <main className="">
      <div className="mx-auto max-w-4xl space-y-10">
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold text-center text-[#aa7b38]">
            Add a New Book
          </h1>
          <p className="text-md text-[#6b4a2a] text-center">
            Upload a PDF to generate your interactive interview
          </p>
        </section>
        <UploadForm />
      </div>
    </main>
  );
}
