import { NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/llm/gemini";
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
    const genAI = await getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const prompt = buildScoutingPrompt(body);
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: scoutingReportSchema,
      },
    });

    const text = result.response.text();
    return new NextResponse(text, {
      headers: { "content-type": "application/json" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate scouting report." },
      { status: 500 }
    );
  }
}
