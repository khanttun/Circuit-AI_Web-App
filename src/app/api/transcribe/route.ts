import { NextResponse } from "next/server";
import {
  GROQ_TRANSCRIPTION_URL,
  TRANSCRIPTION_MODEL,
  groqRequestUrl,
} from "@/lib/server/groq";

export const runtime = "nodejs";

const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const AUDIO_TYPES = new Set([
  "audio/webm",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp4",
  "audio/m4a",
]);

type TranscriptionResponse = { text?: string };

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || !file.size) {
      return NextResponse.json({ error: "An audio file is required." }, { status: 400 });
    }
    if (file.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: "Audio files must be 25 MB or smaller." }, { status: 413 });
    }
    if (file.type && !AUDIO_TYPES.has(file.type) && ![...AUDIO_TYPES].some((type) => file.type.startsWith(`${type};`))) {
      return NextResponse.json({ error: "Use a supported audio recording format." }, { status: 400 });
    }

    const upstream = new FormData();
    const mimeType = file.type.split(";")[0].toLowerCase();
    const extension = mimeType === "audio/x-wav"
      ? "wav"
      : mimeType.split("/")[1] || "webm";
    const filename = `recording.${extension}`;
    upstream.append("file", file, filename);
    upstream.append("model", TRANSCRIPTION_MODEL);
    upstream.append("response_format", "json");
    upstream.append("temperature", "0");
    const result = await groqRequestUrl<TranscriptionResponse>(GROQ_TRANSCRIPTION_URL, {
      method: "POST",
      body: upstream,
    });
    if (!result.text?.trim()) throw new Error("Groq returned an empty transcription.");
    return NextResponse.json({ text: result.text.trim() });
  } catch (error) {
    console.error("Transcription route error", error);
    const message = error instanceof Error && error.message.includes("GROQ_API_KEY")
      ? "The AI service is not configured."
      : error instanceof Error && error.message.startsWith("Groq request failed")
        ? error.message
        : "Audio transcription failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
