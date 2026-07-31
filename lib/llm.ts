import { InferenceClient } from "@huggingface/inference";

const CHAT_MODEL = "meta-llama/Llama-3.1-8B-Instruct";

let client: InferenceClient | null = null;

function getClient(): InferenceClient {
  if (!client) {
    const apiKey = process.env.HUGGINGFACE_API_KEY;
    if (!apiKey) {
      throw new Error("HUGGINGFACE_API_KEY environment variable is not set");
    }
    client = new InferenceClient(apiKey);
  }
  return client;
}

export async function generateAnswer(
  question: string,
  contextSegments: string[],
): Promise<string> {
  if (contextSegments.length === 0) {
    return "I couldn't find anything relevant to that question in this book.";
  }

  const context = contextSegments.join("\n\n---\n\n");

  const response = await getClient().chatCompletion({
    model: CHAT_MODEL,
    provider: "novita",
    messages: [
      {
        role: "system",
        content:
          "You are a helpful assistant answering questions about a specific book, using only the excerpts provided. " +
          "If the excerpts don't contain the answer, say so honestly instead of making something up.",
      },
      {
        role: "user",
        content: `Book excerpts:\n${context}\n\nQuestion: ${question}`,
      },
    ],
    max_tokens: 400,
  });

  return response.choices[0]?.message?.content ?? "No answer generated.";
}

export async function generateBookDescription(
  title: string,
  author: string,
  openingSegments: string[],
): Promise<string> {
  if (openingSegments.length === 0) {
    return "";
  }

  const excerpt = openingSegments.join("\n\n---\n\n");

  const response = await getClient().chatCompletion({
    model: CHAT_MODEL,
    provider: "novita",
    messages: [
      {
        role: "system",
        content:
          "You write short, engaging back-cover style book descriptions (2-3 sentences, no spoilers) " +
          "based only on the opening excerpts provided.",
      },
      {
        role: "user",
        content: `Book: "${title}" by ${author}\n\nOpening excerpts:\n${excerpt}\n\nWrite a short description of this book.`,
      },
    ],
    max_tokens: 150,
  });

  return response.choices[0]?.message?.content?.trim() ?? "";
}
