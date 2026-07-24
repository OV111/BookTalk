"use client";
import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { upload } from "@vercel/blob/client";
import { Upload, Image as ImageIcon } from "lucide-react";
import { voices } from "@/lib/constants";
import { toast } from "sonner";
import { createBook, saveBookSegments } from "@/lib/actions/book.actions";
import { parsePDFFile, splitIntoSegments, dataURItoBlob } from "@/lib/utils";
import type { CreateBook } from "@/types/types";

const UploadForm: React.FC = () => {
  const { user } = useUser();
  const router = useRouter();

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [voice, setVoice] = useState("rachel");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  function handlePdfChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setPdfFile(file);
      setPdfName(file.name);
    }
  }

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setCoverFile(file);
      if (coverPreview) URL.revokeObjectURL(coverPreview);
      const url = URL.createObjectURL(file);
      setCoverPreview(url);
    }
  }

  const resetForm = () => {
    formRef.current?.reset();
    setPdfFile(null);
    setPdfName(null);
    setCoverFile(null);
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverPreview(null);
    setTitle("");
    setAuthor("");
    setVoice("rachel");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user) return toast.error("Please login to upload a book");
    if (!pdfFile) return toast.error("Please select a PDF file");
    if (!title.trim() || !author.trim())
      return toast.error("Title and author are required");

    setIsSubmitting(true);
    const toastId = toast.loading("Reading your PDF...");

    try {
      // STEP 1: Parse PDF
      console.log("🔵 STEP 1: Parsing PDF...");
      const parsed = await parsePDFFile(pdfFile);
      console.log(
        "✅ STEP 1: PDF parsed successfully, text length:",
        parsed.text?.length,
      );

      if (!parsed.text || parsed.text.trim().length === 0) {
        toast.error(
          "Could not extract text from this PDF. It may be scanned or image-only.",
          { id: toastId },
        );
        setIsSubmitting(false);
        return;
      }

      toast.loading("Uploading your book...", { id: toastId });

      // STEP 2: Upload PDF to Vercel Blob
      console.log("🔵 STEP 2: Uploading PDF...");
      let pdfResult;
      try {
        pdfResult = await upload(pdfFile.name, pdfFile, {
          access: "public",
          handleUploadUrl: "/api/blob-upload",
        });

        console.log("✅ STEP 2: PDF uploaded successfully");
        console.log("  - url:", pdfResult.url);
        console.log("  - pathname:", pdfResult.pathname);
      } catch (uploadError) {
        console.error("❌ STEP 2: PDF upload failed:", uploadError);
        toast.error("Failed to upload PDF: " + String(uploadError), {
          id: toastId,
        });
        setIsSubmitting(false);
        return;
      }

      // STEP 3: Upload cover (optional)
      console.log("🔵 STEP 3: Processing cover...");
      let coverResult: Awaited<ReturnType<typeof upload>> | null = null;

      try {
        if (coverFile) {
          console.log("  - Using provided cover file...");
          coverResult = await upload(coverFile.name, coverFile, {
            access: "public",
            handleUploadUrl: "/api/blob-upload",
          });
          console.log("✅ STEP 3: Cover uploaded (provided)");
        } else if (
          parsed.coverImage &&
          parsed.coverImage.startsWith("data:image")
        ) {
          console.log("  - Generating cover from PDF...");
          const blob = dataURItoBlob(parsed.coverImage);
          const autoFile = new File([blob], "cover.png", { type: "image/png" });
          coverResult = await upload(autoFile.name, autoFile, {
            access: "public",
            handleUploadUrl: "/api/blob-upload",
          });
          console.log("✅ STEP 3: Cover uploaded (auto-generated)");
        } else {
          console.log("  - No cover provided or generated");
        }
      } catch (coverError) {
        console.warn(
          "⚠️ STEP 3: Cover upload failed, continuing without cover:",
          coverError,
        );
        // Don't block the whole upload if cover fails
      }

      // STEP 4: Save to database
      console.log("🔵 STEP 4: Saving to database...");
      const payload: CreateBook = {
        clerkId: user.id,
        title: title.trim(),
        author: author.trim(),
        persona: voice,
        fileURL: pdfResult.url,
        fileBlobKey: pdfResult.pathname,
        coverURL: coverResult?.url,
        coverBlobKey: coverResult?.pathname,
        fileSize: pdfFile.size,
      };
      console.log("  - Payload:", JSON.stringify(payload, null, 2));

      let result;
      try {
        result = await createBook(payload);
        console.log("✅ STEP 4: createBook response:", result);
      } catch (createBookError) {
        console.error(
          "❌ STEP 4: createBook threw an exception:",
          createBookError,
        );
        toast.error("Failed to save book. Please try again.", { id: toastId });
        setIsSubmitting(false);
        return;
      }

      if (!result.success || !result.data) {
        console.error("❌ STEP 4: createBook returned error:", result.error);
        toast.error(
          "Something went wrong creating the book: " +
            (result.error || "Unknown error"),
          { id: toastId },
        );
        setIsSubmitting(false);
        return;
      }

      // STEP 5: Save segments (if new book)
      if (!result.alreadyExists) {
        console.log("🔵 STEP 5: Saving text segments...");
        toast.loading("Processing text for voice chat...", { id: toastId });
        try {
          const segments = splitIntoSegments(parsed.pages);
          const segmentResult = await saveBookSegments(
            result.data._id,
            user.id,
            segments,
          );

          if (!segmentResult.success) {
            console.error(
              "❌ STEP 5: Segment save failed:",
              segmentResult.error,
            );
            toast.error(
              "Book created, but processing its text failed. Please try re-uploading.",
              { id: toastId },
            );
            setIsSubmitting(false);
            return;
          }
          console.log("✅ STEP 5: Segments saved successfully");
        } catch (segmentError) {
          console.error(
            "❌ STEP 5: Segment save threw exception:",
            segmentError,
          );
          toast.error("Failed to process book text.", { id: toastId });
          setIsSubmitting(false);
          return;
        }
      }

      console.log("🎉 ALL STEPS COMPLETED SUCCESSFULLY");
      toast.success(
        result.alreadyExists
          ? "This book already exists in your library."
          : "Book uploaded successfully!",
        { id: toastId },
      );

      resetForm();
      router.push("/");
    } catch (error) {
      console.error("❌ UNEXPECTED ERROR:", error);
      toast.error("Upload failed. Please try again.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      ref={formRef}
      className="font-serif text-[#6b4a2a] max-w-190 mx-auto flex flex-col gap-8"
      aria-label="Book upload form"
      onSubmit={onSubmit}
    >
      {/* PDF Dropzone */}
      <div className="flex flex-col">
        <label className="text-sm mb-2 text-[#6b4a2a]">Book PDF File</label>
        <label className="flex flex-col items-center gap-4 p-5 rounded-xl border-2 border-dashed border-[#6b4a2a]/25 bg-linear-to-b from-[#fffaf5]/60 to-[#fffaf5]/40 cursor-pointer transition-colors hover:border-[#6b4a2a]/45">
          <Upload />
          <div className="flex flex-col text-center">
            <div className="font-semibold text-base">Click to upload PDF</div>
            <div className="text-sm text-[#9b8b80]">PDF file (max 50MB)</div>
            {pdfName && (
              <div className="mt-2 text-sm text-[#6b4a2a]">{pdfName}</div>
            )}
          </div>
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            onChange={handlePdfChange}
            className="hidden"
          />
        </label>
      </div>

      {/* Cover Image (optional) */}
      <div className="flex flex-col">
        <label className="text-sm mb-2 text-[#6b4a2a]">
          Cover Image (Optional)
        </label>
        <div className="flex">
          <label className="flex flex-col items-center justify-center gap-1 p-4 w-full h-35 rounded-[10px] border-2 border-dashed border-[#6b4a2a]/25 bg-linear-to-b from-[#fffaf5]/60 to-[#fffaf5]/40 text-[#6b4a2a] cursor-pointer transition-colors hover:border-[#6b4a2a]/30">
            {coverPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={coverPreview}
                alt="Cover preview"
                className="max-w-full max-h-full object-cover rounded-lg"
              />
            ) : (
              <>
                <ImageIcon
                  size={32}
                  color="#6b4a2a"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <div className="font-semibold">Click to upload cover image</div>
                <div className="text-sm text-[#9b8b80]">
                  Leave empty to auto-generate from PDF
                </div>
              </>
            )}
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverChange}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Title */}
      <div className="flex flex-col">
        <label className="text-sm mb-2 text-[#6b4a2a]">Title</label>
        <input
          className="px-4 py-3 rounded-lg border border-[#6b4a2a]/12 bg-white/90 text-[#6b4a2a] font-serif transition-colors focus:outline-none focus:border-[#6b4a2a]"
          placeholder="ex: Rich Dad Poor Dad"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      {/* Author */}
      <div className="flex flex-col">
        <label className="text-sm mb-2 text-[#6b4a2a]">Author Name</label>
        <input
          className="px-4 py-3 rounded-lg border border-[#6b4a2a]/12 bg-white/90 text-[#6b4a2a] font-serif transition-colors focus:outline-none focus:border-[#6b4a2a]"
          placeholder="ex: Robert Kiyosaki"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </div>

      {/* Voice selector */}
      <div className="flex flex-col">
        <label className="text-sm mb-2 text-[#6b4a2a]">
          Choose Assistant Voice
        </label>
        <div
          className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(140px,1fr))]"
          role="radiogroup"
          aria-label="Choose assistant voice"
        >
          {voices.map((v) => (
            <label
              key={v.id}
              className={`p-3 rounded-[10px] border cursor-pointer transition-all bg-linear-to-b from-[#fffaf5]/70 to-[#fffaf5]/30 ${
                voice === v.id
                  ? "border-[#6b4a2a] shadow-[0_6px_18px_rgba(107,74,42,0.08)] from-[#fff5eb]/95 to-[#fff5eb]/90"
                  : "border-[#6b4a2a]/8"
              }`}
            >
              <input
                type="radio"
                name="voice"
                value={v.id}
                checked={voice === v.id}
                onChange={() => setVoice(v.id)}
                className="hidden"
              />
              <div className="font-bold">{v.label}</div>
              <div className="text-sm text-[#9b8b80]">{v.desc}</div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-[#6b4a2a] text-white px-5 py-3 rounded-[10px] border-none cursor-pointer font-bold transition-opacity hover:opacity-90 disabled:opacity-50"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Uploading..." : "Begin Synthesis"}
        </button>
      </div>
    </form>
  );
};

export default UploadForm;
