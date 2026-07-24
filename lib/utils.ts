import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { TextSegment } from "@/types/types";
import { voices, DEFAULT_VOICE } from "@/lib/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getVoice = (persona?: string) => {
  if (!persona) {
    return voices.find((v) => v.id === DEFAULT_VOICE) ?? voices[0];
  }
  return (
    voices.find((v) => v.id === persona) ??
    voices.find((v) => v.id === DEFAULT_VOICE) ??
    voices[0]
  );
};

// Format duration in seconds to MM:SS format
export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

// Serialize Mongoose documents to plain JSON objects (strips ObjectId, Date, etc.)
export const serializeData = <T>(data: T): T =>
  JSON.parse(JSON.stringify(data));

// Auto generate slug
export function generateSlug(text: string): string {
  return text
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Escape regex special characters to prevent ReDoS attacks
export const escapeRegex = (str: string): string => {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * FIX: previously this received one big joined string with no way to know
 * which page each word came from, because parsePDFFile flattened all pages
 * into a single string before this ran. Now it receives an array of
 * per-page text (see ParsedPage below) and tracks the page number for
 * every segment as it slices across page boundaries.
 */
export type ParsedPage = {
  pageNumber: number;
  text: string;
};

export const splitIntoSegments = (
  pages: ParsedPage[],
  segmentSize: number = 500,
  overlapSize: number = 50
): TextSegment[] => {
  if (segmentSize <= 0) {
    throw new Error("segmentSize must be greater than 0");
  }
  if (overlapSize < 0 || overlapSize >= segmentSize) {
    throw new Error("overlapSize must be >= 0 and < segmentSize");
  }

  // Flatten to a list of { word, pageNumber } so we know, for any word
  // index in the combined text, which page it originally came from.
  const wordsWithPage: { word: string; pageNumber: number }[] = [];
  for (const page of pages) {
    const words = page.text.split(/\s+/).filter((w) => w.length > 0);
    for (const word of words) {
      wordsWithPage.push({ word, pageNumber: page.pageNumber });
    }
  }

  const segments: TextSegment[] = [];
  let segmentIndex = 0;
  let startIndex = 0;

  while (startIndex < wordsWithPage.length) {
    const endIndex = Math.min(startIndex + segmentSize, wordsWithPage.length);
    const segmentSlice = wordsWithPage.slice(startIndex, endIndex);
    const segmentText = segmentSlice.map((w) => w.word).join(" ");

    // Page number for a segment = the page its first word came from.
    // (A segment can span two pages near a page boundary; we tag it with
    // where it starts, which is what "jump to source page" links use.)
    const pageNumber = segmentSlice[0]?.pageNumber ?? pages[0]?.pageNumber ?? 1;

    segments.push({
      text: segmentText,
      segmentIndex,
      pageNumber,
      wordCount: segmentSlice.length,
    });

    segmentIndex++;

    if (endIndex >= wordsWithPage.length) break;

    startIndex += segmentSize - overlapSize;
  }

  return segments;
};

export interface ParsedPDF {
  text: string; // full joined text, kept for backwards-compat / display
  pages: ParsedPage[]; // NEW: per-page text, needed for page-aware segments
  pageCount: number;
  coverImage: string;
}

export function dataURItoBlob(dataURI: string): Blob {
  const byteString = atob(dataURI.split(",")[1]);
  const mimeString = dataURI.split(",")[0].split(":")[1].split(";")[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

/**
 * FIX: now returns `pages` (per-page text) alongside the joined `text`,
 * so downstream chunking can tag each segment with its real page number
 * instead of losing that information at the join step.
 */
export async function parsePDFFile(file: File): Promise<ParsedPDF> {
  const pdfjsLib = await import("pdfjs-dist");

  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdfDocument = await loadingTask.promise;

    const firstPage = await pdfDocument.getPage(1);
    const viewport = firstPage.getViewport({ scale: 2 });

    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not get canvas context");
    }

    await firstPage.render({
      canvasContext: context,
      canvas: canvas,
      viewport: viewport,
    }).promise;

    const coverImage = canvas.toDataURL("image/png");

    const pages: ParsedPage[] = [];
    for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
      const page = await pdfDocument.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      pages.push({ pageNumber: pageNum, text: pageText });
    }

    return {
      text: pages.map((p) => p.text).join("\n\n"),
      pages,
      pageCount: pdfDocument.numPages,
      coverImage,
    };
  } catch (error) {
    throw new Error(
      `Failed to parse PDF file: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}