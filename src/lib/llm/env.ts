import { readFile } from "fs/promises";
import path from "path";

export async function getGeminiApiKey() {
  if (process.env.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY;
  }

  const envPath = path.join(process.cwd(), "gemini.env");
  try {
    const raw = await readFile(envPath, "utf-8");
    const match = raw.match(/^GEMINI_API_KEY=(.+)$/m);
    return match ? match[1].trim() : "";
  } catch (error) {
    return "";
  }
}
