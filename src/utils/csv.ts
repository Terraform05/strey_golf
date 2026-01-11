import Papa from "papaparse";

export async function fetchCsv(url: string) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch CSV: ${res.status}`);
  }
  return res.text();
}

export function parseCsv(text: string) {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
    transform: (value) => (typeof value === "string" ? value.trim() : value),
  });

  if (parsed.errors?.length) {
    throw new Error("CSV parse error");
  }

  return parsed.data;
}
