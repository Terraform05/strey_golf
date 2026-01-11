type SplitName = {
  first: string;
  last: string;
};

export function splitName(name: string): SplitName {
  const trimmed = name.trim();
  if (!trimmed) return { first: "", last: "" };
  const parts = trimmed.split(/\s+/);
  const first = parts.shift() ?? trimmed;
  const last = parts.join(" ");
  return { first, last };
}
