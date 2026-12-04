import { NextResponse } from "next/server";
import { normalizeAssistantText } from "@/lib/format";
import {
  CHAT_MODEL,
  VISION_MODEL,
  groqRequest,
} from "@/lib/server/groq";

export const runtime = "nodejs";

type MessagePart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

type ChatMessage = {
  role: "user" | "assistant";
  content: string | MessagePart[];
};

type ChatResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
};

const MAX_MESSAGES = 40;
const MAX_TEXT_LENGTH = 12_000;
const MAX_IMAGE_DATA_LENGTH = 5 * 1024 * 1024;
const RESPONSE_STYLE_INSTRUCTION = [
  "Use plain Markdown that is easy for a general electronics learner to read.",
  "Prefer Unicode symbols such as Ω, μ, ×, ±, and °C instead of LaTeX.",
  "Do not use LaTeX delimiters ($, $$, \\(, \\), \\[ or \\]) or raw commands such as \\Omega.",
  "Write component values as 4.7 kΩ, 1 kΩ, and 10 Ω.",
  "For component identification, use a concise table when it improves clarity.",
].join(" ");

function isMessagePart(value: unknown): value is MessagePart {
  if (!value || typeof value !== "object") return false;
  const part = value as Record<string, unknown>;
  if (part.type === "text") return typeof part.text === "string";
  if (part.type !== "image_url" || !part.image_url || typeof part.image_url !== "object") return false;
  const imageUrl = part.image_url as Record<string, unknown>;
  return typeof imageUrl.url === "string" && /^data:image\/(jpeg|png|webp);base64,/i.test(imageUrl.url);
}

function validateMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_MESSAGES) return null;
  const messages: ChatMessage[] = [];
  let imageCount = 0;

  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const message = item as Record<string, unknown>;
    if (message.role !== "user" && message.role !== "assistant") return null;
    const content = message.content;
    if (typeof content === "string") {
      if (content.length > MAX_TEXT_LENGTH) return null;
      messages.push({ role: message.role, content });
      continue;
    }
    if (!Array.isArray(content) || content.length === 0 || !content.every(isMessagePart)) return null;
    for (const part of content) {
      if (part.type === "text" && part.text.length > MAX_TEXT_LENGTH) return null;
      if (part.type === "image_url") {
        imageCount += 1;
        if (part.image_url.url.length > MAX_IMAGE_DATA_LENGTH) return null;
      }
    }
    messages.push({ role: message.role, content });
  }

  return imageCount > 3 ? null : messages;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: unknown };
    const messages = validateMessages(body.messages);
    if (!messages) {
      return NextResponse.json({ error: "Provide a valid conversation with up to three supported images." }, { status: 400 });
    }

    const hasImage = messages.some(
      (message) => Array.isArray(message.content) && message.content.some((part) => part.type === "image_url"),
    );
    const response = await groqRequest<ChatResponse>("/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: hasImage ? VISION_MODEL : CHAT_MODEL,
        messages: [{ role: "system", content: RESPONSE_STYLE_INSTRUCTION }, ...messages],
        temperature: 0.3,
        max_tokens: 2_048,
      }),
    });
    const content = normalizeAssistantText(response.choices?.[0]?.message?.content?.trim() || "");
    if (!content) throw new Error("Groq returned an empty response.");
    return NextResponse.json({ content });
  } catch (error) {
    console.error("Chat route error", error);
    const message = error instanceof Error && error.message.includes("GROQ_API_KEY")
      ? "The AI service is not configured."
      : "The AI service is temporarily unavailable. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
