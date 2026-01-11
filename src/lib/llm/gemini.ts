import { getGeminiApiKey } from "@/lib/llm/env";

const DEFAULT_MODEL = "gemini-2.5-flash-lite";

type GenerateOptions = {
  prompt: string;
  responseSchema?: Record<string, unknown>;
  responseMimeType?: string;
  maxOutputTokens?: number;
  model?: string;
};

function cleanSchemaForGemini(
  schema: Record<string, unknown>
): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  Object.entries(schema).forEach(([key, value]) => {
    if (key === "type" && Array.isArray(value)) {
      const nonNull = value.filter((t) => t !== "null");
      cleaned.type = nonNull.length ? nonNull[0] : "string";
      return;
    }
    if (Array.isArray(value)) {
      cleaned[key] = value.map((item) =>
        typeof item === "object" && item !== null
          ? cleanSchemaForGemini(item as Record<string, unknown>)
          : item
      );
      return;
    }
    if (typeof value === "object" && value !== null) {
      cleaned[key] = cleanSchemaForGemini(value as Record<string, unknown>);
      return;
    }
    cleaned[key] = value;
  });
  return cleaned;
}

export async function generateGeminiContent({
  prompt,
  responseSchema,
  responseMimeType = "application/json",
  maxOutputTokens = 1024,
  model = DEFAULT_MODEL,
}: GenerateOptions) {
  const apiKey = await getGeminiApiKey();
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const generationConfig: Record<string, unknown> = {
    temperature: 0.2,
    maxOutputTokens,
    responseMimeType,
  };

  if (responseSchema) {
    generationConfig.responseSchema = cleanSchemaForGemini(responseSchema);
  }

  async function post(body: Record<string, unknown>) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return { res, data };
  }

  const basePayload = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig,
  };

  let { res, data } = await post(basePayload);

  if (!res.ok && responseSchema) {
    const retryPayload = {
      contents: basePayload.contents,
      generationConfig: {
        ...generationConfig,
        responseSchema: undefined,
      },
    };
    ({ res, data } = await post(retryPayload));
  }

  if (!res.ok) {
    const message =
      typeof data?.error?.message === "string"
        ? data.error.message
        : "Gemini request failed";
    throw new Error(`Gemini ${res.status}: ${message}`);
  }

  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("") ?? "";

  return text;
}
