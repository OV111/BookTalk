import { InferenceClient } from "@huggingface/inference";

const EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2";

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

export async function generateEmbedding(text: string): Promise<number[]> {
  const output = await getClient().featureExtraction({
    model: EMBEDDING_MODEL,
    inputs: text,
    provider: "hf-inference",
  });

  // Some models return token-level vectors ([][]) instead of one pooled vector ([])
  if (Array.isArray(output[0])) {
    return meanPool(output as number[][]);
  }
  return output as number[];
}

function meanPool(tokenVectors: number[][]): number[] {
  const dims = tokenVectors[0].length;
  const pooled = new Array(dims).fill(0);
  for (const vec of tokenVectors) {
    for (let i = 0; i < dims; i++) pooled[i] += vec[i];
  }
  return pooled.map((sum) => sum / tokenVectors.length);
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const BATCH_SIZE = 5;
  const results: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const batchEmbeddings = await Promise.all(batch.map(generateEmbedding));
    results.push(...batchEmbeddings);
  }

  return results;
}
