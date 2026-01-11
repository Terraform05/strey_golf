import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

export async function GET() {
  const filePath = path.join(process.cwd(), "data", "nsrc_vault.json");

  try {
    const raw = await readFile(filePath, "utf-8");
    return new NextResponse(raw, {
      headers: { "content-type": "application/json" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "nsrc_vault.json not found. Run preprocess.py to generate it.",
      },
      { status: 404 }
    );
  }
}
