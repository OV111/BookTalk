import React from "react";
import UploadForm from "@/components/UploadForm";

export default function NewBook() {
  return (
    <main className="wrapper container">
      <div className="mx-auto max-w-[800px] space-y-10">
        <section className="flex flex-col gap-5">
          <h1 className="text-2xl font-semibold text-center ">Add a New Book</h1>
          <p className="text-lg font-thin">Upload a PDF to generate your interactive interview</p>
        </section>
        <UploadForm />
      </div>
    </main>
  );
}
