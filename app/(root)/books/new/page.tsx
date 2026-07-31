import React from "react";
import { auth } from "@clerk/nextjs/server";
import UploadForm from "@/components/home/UploadForm";

export default async function NewBook() {
  await auth.protect();

  return (
    <main className="wrapper container">
      <div className="mx-auto max-w-[800px] space-y-10">
        <section className="flex flex-col gap-4"  >
          <h1 className="text-2xl font-semibold text-center text-[#aa7b38]">
            Add a New Book
          </h1>
          <p className="text-md  text-[#6b4a2a] text-center">
            Upload a PDF to generate your interactive interview
          </p>
        </section>
        <UploadForm />
      </div>
    </main>
  );
}
