const GROQ_DEFAULT_BASE_URL = "https://api.groq.com/openai/v1";

export const GROQ_API_URL = process.env.GROQ_API_URL?.trim() || `${GROQ_DEFAULT_BASE_URL}/chat/completions`;
export const GROQ_TRANSCRIPTION_URL =
  process.env.GROQ_TRANSCRIPTION_URL?.trim() || `${GROQ_DEFAULT_BASE_URL}/audio/transcriptions`;
export const CHAT_MODEL = process.env.GROQ_MODEL?.trim() || "qwen/qwen3.8-27b";
export const VISION_MODEL = CHAT_MODEL;
export const TRANSCRIPTION_MODEL = process.env.GROQ_TRANSCRIPTION_MODEL?.trim() || "whisper-large-v3-turbo";

const GROQ_BASE_URL = GROQ_API_URL.replace(/\/chat\/completions\/?$/, "");

export function getGroqApiKey() {
  return process.env.GROQ_API_KEY?.trim() || null;
}

export async function groqRequest<T>(path: string, init: RequestInit = {}) {
  return groqRequestUrl<T>(`${GROQ_BASE_URL}${path}`, init);
}

export async function groqRequestUrl<T>(url: string, init: RequestInit = {}) {
  const apiKey = getGroqApiKey();
  if (!apiKey) throw new Error("GROQ_API_KEY is not configured.");

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${apiKey}`);
  const response = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Groq request failed (${response.status}): ${body.slice(0, 300)}`);
  }

  return (await response.json()) as T;
}
