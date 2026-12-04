import { NextResponse } from "next/server";
import {
  CHAT_MODEL,
  TRANSCRIPTION_MODEL,
  VISION_MODEL,
  getGroqApiKey,
  groqRequest,
} from "@/lib/server/groq";

type GroqModelList = { data?: Array<{ id?: string }> };

export async function GET() {
  if (!getGroqApiKey()) {
    return NextResponse.json(
      { ok: false, configured: false, groq: false, message: "GROQ_API_KEY is not configured." },
      { status: 503 },
    );
  }

  try {
    const models = await groqRequest<GroqModelList>("/models");
    const available = new Set((models.data ?? []).map((model) => model.id));
    const required = [CHAT_MODEL, VISION_MODEL, TRANSCRIPTION_MODEL];
    const missing = required.filter((model) => !available.has(model));

    if (missing.length) {
      return NextResponse.json(
        { ok: false, configured: true, groq: true, missingModels: missing, message: "One or more configured Groq models are unavailable." },
        { status: 503 },
      );
    }

    return NextResponse.json({ ok: true, configured: true, groq: true });
  } catch {
    return NextResponse.json(
      { ok: false, configured: true, groq: false, message: "Groq configuration could not be verified." },
      { status: 503 },
    );
  }
}
