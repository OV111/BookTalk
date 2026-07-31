import { describe, expect, it } from "vitest";
import {
  escapeRegex,
  formatDuration,
  generateSlug,
  serializeData,
  splitIntoSegments,
} from "@/lib/utils";

describe("generateSlug", () => {
  it("lowercases and hyphenates a title", () => {
    expect(generateSlug("The Four Agreements")).toBe("the-four-agreements");
  });

  it("strips a file extension", () => {
    expect(generateSlug("My Book.pdf")).toBe("my-book");
  });

  it("removes special characters", () => {
    expect(generateSlug("Sci-Fi: A Novel!")).toBe("sci-fi-a-novel");
  });

  it("trims leading/trailing hyphens", () => {
    expect(generateSlug("  --Hello World--  ")).toBe("hello-world");
  });
});

describe("formatDuration", () => {
  it("formats sub-minute durations", () => {
    expect(formatDuration(5)).toBe("0:05");
  });

  it("formats whole minutes", () => {
    expect(formatDuration(120)).toBe("2:00");
  });

  it("formats minutes and seconds", () => {
    expect(formatDuration(125)).toBe("2:05");
  });

  it("formats zero", () => {
    expect(formatDuration(0)).toBe("0:00");
  });
});

describe("escapeRegex", () => {
  it("escapes regex special characters", () => {
    expect(escapeRegex("a.b*c?")).toBe("a\\.b\\*c\\?");
  });

  it("leaves plain text untouched", () => {
    expect(escapeRegex("hello world")).toBe("hello world");
  });
});

describe("serializeData", () => {
  it("strips undefined/functions and dates become ISO strings", () => {
    const input = { date: new Date("2026-01-01T00:00:00.000Z"), n: 1 };
    expect(serializeData(input)).toEqual({
      date: "2026-01-01T00:00:00.000Z",
      n: 1,
    });
  });
});

describe("splitIntoSegments", () => {
  const pages = [
    { pageNumber: 1, text: Array.from({ length: 10 }, (_, i) => `w${i}`).join(" ") },
    { pageNumber: 2, text: Array.from({ length: 10 }, (_, i) => `x${i}`).join(" ") },
  ];

  it("splits words into segments of the given size", () => {
    const segments = splitIntoSegments(pages, 5, 0);
    expect(segments).toHaveLength(4);
    expect(segments[0].wordCount).toBe(5);
    expect(segments[0].segmentIndex).toBe(0);
  });

  it("tags each segment with the page it starts on", () => {
    const segments = splitIntoSegments(pages, 5, 0);
    expect(segments[0].pageNumber).toBe(1);
    expect(segments[2].pageNumber).toBe(2);
  });

  it("applies overlap between consecutive segments", () => {
    const segments = splitIntoSegments(pages, 5, 2);
    const firstWords = segments[0].text.split(" ");
    const secondWords = segments[1].text.split(" ");
    expect(secondWords.slice(0, 2)).toEqual(firstWords.slice(-2));
  });

  it("throws on invalid segmentSize", () => {
    expect(() => splitIntoSegments(pages, 0, 0)).toThrow();
  });

  it("throws when overlapSize >= segmentSize", () => {
    expect(() => splitIntoSegments(pages, 5, 5)).toThrow();
  });
});
