import { NextResponse } from "next/server";
import { generateGeminiContent } from "@/lib/llm/gemini";
import { scoutingReportSchema } from "@/lib/llm/schemas";
import { buildScoutingPrompt } from "@/lib/llm/prompts";

type RequestBody = {
  player: string;
  tone: "sportscenter" | "locker-room";
  record: string;
  points: number;
  ptPctg: number;
  npd: number;
  singlesPoints: number;
  singlesNpd: number;
  fourballPoints: number;
  fourballNpd: number;
  nemesis: string;
  patsy: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RequestBody;
    const prompt = buildScoutingPrompt(body);
    const text = await generateGeminiContent({
      prompt,
      responseSchema: scoutingReportSchema,
      responseMimeType: "application/json",
      model: "gemini-2.5-flash-lite",
    });
    return new NextResponse(text, {
      headers: { "content-type": "application/json" },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate report.";
    console.error("Scouting report error:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
