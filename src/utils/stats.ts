export function cmp(a: string | number, b: string | number) {
  if (a === b) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

export function fmtInt(value: number) {
  if (!Number.isFinite(value)) return "";
  const isInt = Math.abs(value - Math.round(value)) < 1e-9;
  return isInt ? String(Math.round(value)) : value.toFixed(1);
}

export function pct(value: number, digits = 1) {
  if (!Number.isFinite(value)) return "0.0%";
  return `${(value * 100).toFixed(digits)}%`;
}

export function pointsFromResult(result: string) {
  if (result === "Win") return 1;
  if (result === "Halved") return 0.5;
  return 0;
}
