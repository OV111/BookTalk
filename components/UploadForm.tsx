"use client";
import React, { useRef, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { upload } from "@vercel/blob/client";
import styles from "./UploadForm.module.css";
import { Upload, Image as ImageIcon } from "lucide-react";
import { voices } from "@/lib/constants";
import { toast } from "sonner";
import { createBook, saveBookSegments } from "@/lib/actions/book.actions";
import { parsePDFFile, splitIntoSegments } from "@/lib/utils";
import type { CreateBook } from "@/types/types";

const UploadForm: React.FC = () => {
  const { user } = useUser();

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
      const url = URL.createObjectURL(file);
      setCoverPreview(url);
    }
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user) {
      return toast.error("Please login to upload a book");
    }
    if (!pdfFile) {
      return toast.error("Please select a PDF file");
    }
    if (!title.trim() || !author.trim()) {
      return toast.error("Title and author are required");
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Reading your PDF...");

    try {
      // 1. Extract text + cover image client-side before upload
      const parsed = await parsePDFFile(pdfFile);

      toast.loading("Uploading your book...", { id: toastId });

      const pdfBlob = await upload(pdfFile.name, pdfFile, {
        access: "public",
        handleUploadUrl: "/api/upload",
      });

      let coverBlob: { url: string; pathname: string } | null = null;
      if (coverFile) {
        coverBlob = await upload(coverFile.name, coverFile, {
          access: "public",
          handleUploadUrl: "/api/upload",
        });
      }

      const payload: CreateBook = {
        clerkId: user.id,
        title: title.trim(),
        author: author.trim(),
        persona: voice,
        fileURL: pdfBlob.url,
        fileBlobKey: pdfBlob.pathname,
        coverURL: coverBlob?.url,
        coverBlobKey: coverBlob?.pathname,
        fileSize: pdfFile.size,
      };

      const result = await createBook(payload);

      if (!result.success || !result.data) {
        toast.error(
          "Something went wrong creating the book. Please try again.",
          { id: toastId },
        );
        return;
      }

      // 2. Only save segments for a newly-created book, not a duplicate
      if (!result.alreadyExists) {
        toast.loading("Processing text for voice chat...", { id: toastId });
        const segments = splitIntoSegments(parsed.text);
        const segmentResult = await saveBookSegments(
          result.data._id,
          user.id,
          segments,
        );

        if (!segmentResult.success) {
          toast.error(
            "Book created, but processing its text failed. Please try re-uploading.",
            { id: toastId },
          );
          return;
        }
      }

      toast.success(
        result.alreadyExists
          ? "This book already exists in your library."
          : "Book uploaded successfully!",
        { id: toastId },
      );
    } catch (error) {
      console.error(error);
      toast.error("Upload failed. Please try again.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className={`${styles.formContainer} ${styles.spaceY8}`}
      aria-label="Book upload form"
      onSubmit={onSubmit}
    >
      {/* PDF Dropzone */}
      <div className={styles.field}>
        <label className={styles.label}>Book PDF File</label>
        <label
          className={styles.dropzone}
          onClick={() => pdfInputRef.current?.click()}
        >
          <Upload />
          <div className={styles.dropText}>
            <div className={styles.dropTitle}>Click to upload PDF</div>
            <div className={styles.dropSub}>PDF file (max 50MB)</div>
            {pdfName && <div className={styles.fileName}>{pdfName}</div>}
          </div>
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            onChange={handlePdfChange}
            className={styles.hiddenInput}
            aria-hidden
          />
        </label>
      </div>

      {/* Cover Image (optional) */}
      <div className={styles.field}>
        <label className={styles.label}>Cover Image (Optional)</label>
        <div className={styles.row}>
          <label
            className={styles.coverBox}
            onClick={() => coverInputRef.current?.click()}
          >
            {coverPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={coverPreview}
                alt="Cover preview"
                className={styles.coverPreview}
              />
            ) : (
              <>
                <ImageIcon
                  size={32}
                  color="#6b4a2a"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <div className={styles.coverText}>
                  Click to upload cover image
                </div>
                <div className={styles.coverHint}>
                  Leave empty to auto-generate from PDF
                </div>
              </>
            )}
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverChange}
              className={styles.hiddenInput}
              aria-hidden
            />
          </label>
        </div>
      </div>

      {/* Title */}
      <div className={styles.field}>
        <label className={styles.label}>Title</label>
        <input
          className={styles.input}
          placeholder="ex: Rich Dad Poor Dad"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      {/* Author */}
      <div className={styles.field}>
        <label className={styles.label}>Author Name</label>
        <input
          className={styles.input}
          placeholder="ex: Robert Kiyosaki"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </div>

      {/* Voice selector */}
      <div className={styles.field}>
        <label className={styles.label}>Choose Assistant Voice</label>
        <div
          className={styles.voiceGrid}
          role="radiogroup"
          aria-label="Choose assistant voice"
        >
          {voices.map((v) => (
            <label
              key={v.id}
              className={`${styles.voiceCard} ${voice === v.id ? styles.voiceCardActive : ""}`}
            >
              <input
                type="radio"
                name="voice"
                value={v.id}
                checked={voice === v.id}
                onChange={() => setVoice(v.id)}
                className={styles.hiddenInput}
              />
              <div className={styles.voiceLabel}>{v.label}</div>
              <div className={styles.voiceDesc}>{v.desc}</div>
            </label>
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.primary}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Uploading..." : "Begin Synthesis"}
        </button>
      </div>
    </form>
  );
};

export default UploadForm;