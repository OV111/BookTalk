import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const featureExtraction = vi.fn();

vi.mock("@huggingface/inference", () => ({
  InferenceClient: vi.fn(function () {
    return { featureExtraction };
  }),
}));

describe("generateEmbedding / generateEmbeddings", () => {
  const originalKey = process.env.HUGGINGFACE_API_KEY;

  beforeEach(() => {
    vi.resetModules();
    featureExtraction.mockReset();
    process.env.HUGGINGFACE_API_KEY = "hf_test_key";
  });

  afterEach(() => {
    process.env.HUGGINGFACE_API_KEY = originalKey;
  });

  it("throws a clear error when HUGGINGFACE_API_KEY is unset", async () => {
    delete process.env.HUGGINGFACE_API_KEY;
    const { generateEmbedding } = await import("./embeddings");

    await expect(generateEmbedding("hello")).rejects.toThrow(
      /HUGGINGFACE_API_KEY environment variable is not set/,
    );
  });

  it("returns a pooled vector as-is when the model returns one vector", async () => {
    featureExtraction.mockResolvedValue([0.1, 0.2, 0.3]);
    const { generateEmbedding } = await import("./embeddings");

    const result = await generateEmbedding("hello");

    expect(result).toEqual([0.1, 0.2, 0.3]);
  });

  it("mean-pools token-level vectors into a single vector", async () => {
    featureExtraction.mockResolvedValue([
      [1, 2],
      [3, 4],
    ]);
    const { generateEmbedding } = await import("./embeddings");

    const result = await generateEmbedding("hello world");

    expect(result).toEqual([2, 3]);
  });

  it("batches multiple texts and preserves order", async () => {
    featureExtraction.mockImplementation(({ inputs }: { inputs: string }) =>
      Promise.resolve([inputs.length, 0]),
    );
    const { generateEmbeddings } = await import("./embeddings");

    const result = await generateEmbeddings(["a", "bb", "ccc"]);

    expect(result).toEqual([
      [1, 0],
      [2, 0],
      [3, 0],
    ]);
  });

  it("reuses a single client across calls", async () => {
    featureExtraction.mockResolvedValue([0.1]);
    const { InferenceClient } = await import("@huggingface/inference");
    const { generateEmbedding } = await import("./embeddings");
    vi.mocked(InferenceClient).mockClear();

    await generateEmbedding("a");
    await generateEmbedding("b");

    expect(InferenceClient).toHaveBeenCalledTimes(1);
  });
});
