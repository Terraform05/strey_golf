import { NextResponse } from "next/server";

const DEFAULT_VOICE_ID = "Dnd9VXpAjEGXiRGBf1O6";
const DEFAULT_VOICE_NAME = "Parker Springfield - TV Broadcaster";
const DEFAULT_MODEL = "eleven_flash_v2_5";
const VOICE_CACHE_TTL_MS = 1000 * 60 * 60;

let cachedVoiceId: string | null = null;
let cachedAt = 0;

async function resolveVoiceId(apiKey: string) {
  if (DEFAULT_VOICE_ID) return DEFAULT_VOICE_ID;

  const voiceName = DEFAULT_VOICE_NAME;
  const now = Date.now();
  if (cachedVoiceId && now - cachedAt < VOICE_CACHE_TTL_MS) {
    return cachedVoiceId;
  }

  const res = await fetch("https://api.elevenlabs.io/v1/voices", {
    headers: {
      "xi-api-key": apiKey,
    },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch ElevenLabs voices.");
  }
  const data = (await res.json()) as { voices?: { name: string; voice_id: string }[] };
  const match = data.voices?.find((voice) => voice.name === voiceName);
  if (!match) {
    throw new Error(`ElevenLabs voice not found: ${voiceName}`);
  }
  cachedVoiceId = match.voice_id;
  cachedAt = now;
  return match.voice_id;
}

export async function POST(req: Request) {
  try {
    const { text } = (await req.json()) as { text?: string };
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Missing text." }, { status: 400 });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing ELEVENLABS_API_KEY." },
        { status: 500 }
      );
    }

    const voiceId = await resolveVoiceId(apiKey);
    const model = DEFAULT_MODEL;

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "content-type": "application/json",
          accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: model,
          voice_settings: {
            stability: 0.4,
            similarity_boost: 0.8,
            style: 0.3,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) {
      const message = await response.text();
      console.error("ElevenLabs TTS error:", message);
      return NextResponse.json(
        { error: "ElevenLabs request failed." },
        { status: response.status }
      );
    }

    const audio = await response.arrayBuffer();
    return new Response(audio, {
      status: 200,
      headers: {
        "content-type": "audio/mpeg",
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error.";
    console.error("ElevenLabs route error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
