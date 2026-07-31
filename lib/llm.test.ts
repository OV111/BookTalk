import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const chatCompletion = vi.fn();

vi.mock("@huggingface/inference", () => ({
  InferenceClient: vi.fn().mockImplementation(function () {
    return { chatCompletion };
  }),
}));

describe("generateAnswer", () => {
  const originalKey = process.env.HUGGINGFACE_API_KEY;

  beforeEach(() => {
    vi.resetModules();
    chatCompletion.mockReset();
    process.env.HUGGINGFACE_API_KEY = "hf_test_key";
  });

  afterEach(() => {
    process.env.HUGGINGFACE_API_KEY = originalKey;
  });

  it("skips the model call and returns a fallback when there is no context", async () => {
    const { generateAnswer } = await import("./llm");

    const result = await generateAnswer("What happens?", []);

    expect(result).toBe(
      "I couldn't find anything relevant to that question in this book.",
    );
    expect(chatCompletion).not.toHaveBeenCalled();
  });

  it("throws a clear error when HUGGINGFACE_API_KEY is unset", async () => {
    delete process.env.HUGGINGFACE_API_KEY;
    const { generateAnswer } = await import("./llm");

    await expect(generateAnswer("q", ["context"])).rejects.toThrow(
      /HUGGINGFACE_API_KEY environment variable is not set/,
    );
  });

  it("joins context segments and returns the model's answer", async () => {
    chatCompletion.mockResolvedValue({
      choices: [{ message: { content: "The desert planet is Arrakis." } }],
    });
    const { generateAnswer } = await import("./llm");

    const result = await generateAnswer("Where is the desert planet?", [
      "segment one",
      "segment two",
    ]);

    expect(chatCompletion).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: expect.arrayContaining([
          expect.objectContaining({
            content: expect.stringContaining("segment one\n\n---\n\nsegment two"),
          }),
        ]),
      }),
    );
    expect(result).toBe("The desert planet is Arrakis.");
  });

  it("falls back to a default string when the model returns no content", async () => {
    chatCompletion.mockResolvedValue({ choices: [] });
    const { generateAnswer } = await import("./llm");

    const result = await generateAnswer("q", ["context"]);

    expect(result).toBe("No answer generated.");
  });
});

describe("generateBookDescription", () => {
  beforeEach(() => {
    vi.resetModules();
    chatCompletion.mockReset();
    process.env.HUGGINGFACE_API_KEY = "hf_test_key";
  });

  it("returns an empty string without calling the model when there are no opening segments", async () => {
    const { generateBookDescription } = await import("./llm");

    const result = await generateBookDescription("Dune", "Frank Herbert", []);

    expect(result).toBe("");
    expect(chatCompletion).not.toHaveBeenCalled();
  });

  it("returns the trimmed model description", async () => {
    chatCompletion.mockResolvedValue({
      choices: [{ message: { content: "  A gripping tale of sand and power.  " } }],
    });
    const { generateBookDescription } = await import("./llm");

    const result = await generateBookDescription("Dune", "Frank Herbert", [
      "In the beginning...",
    ]);

    expect(result).toBe("A gripping tale of sand and power.");
  });
});
