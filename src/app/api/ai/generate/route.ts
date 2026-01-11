import { NextResponse } from "next/server";
import { generateGeminiContent } from "@/lib/llm/gemini";
import {
  buildMatchupPrompt,
  buildPlayerProfilePrompt,
  buildQaPrompt,
  buildTripSummaryPrompt,
} from "@/lib/llm/prompts";

type RequestBody = {
  type: "trip-summary" | "player-profile" | "matchup" | "qa";
  tone: "sportscenter" | "locker-room";
  dataContext: string;
  question?: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RequestBody;
    let prompt = "";

    if (body.type === "trip-summary") {
      prompt = buildTripSummaryPrompt({
        tone: body.tone,
        dataContext: body.dataContext,
      });
    } else if (body.type === "player-profile") {
      prompt = buildPlayerProfilePrompt({
        tone: body.tone,
        dataContext: body.dataContext,
      });
    } else if (body.type === "matchup") {
      prompt = buildMatchupPrompt({
        tone: body.tone,
        dataContext: body.dataContext,
      });
    } else if (body.type === "qa") {
      prompt = buildQaPrompt({
        tone: body.tone,
        question: body.question || "",
        dataContext: body.dataContext,
      });
    } else {
      return NextResponse.json({ error: "Unknown prompt type." }, { status: 400 });
    }

    const text = await generateGeminiContent({
      prompt,
      responseMimeType: "text/plain",
      maxOutputTokens: 1200,
      model: "gemini-2.5-flash-lite",
    });

    return NextResponse.json({ text });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate output.";
    console.error("AI generate error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
