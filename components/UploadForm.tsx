"use client";
import React, { useRef, useState } from "react";
import styles from "./UploadForm.module.css";
import { Upload, Image as ImageIcon } from "lucide-react";
import { voices } from "@/lib/constants";

const UploadForm: React.FC = () => {
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [voice, setVoice] = useState("rachel");
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  function handlePdfChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files && e.target.files[0];
    if (file) setPdfName(file.name);
  }

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCoverPreview(url);
    }
  }

  return (
    <form
      className={`${styles.formContainer} ${styles.spaceY8}`}
      aria-label="Book upload form"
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
        <button type="button" className={styles.primary}>
          Begin Synthesis
        </button>
      </div>
    </form>
  );
};

export default UploadForm;
