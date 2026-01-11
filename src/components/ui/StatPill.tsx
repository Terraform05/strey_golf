type StatPillProps = {
  label: string;
  value: string;
  tone?: "neutral" | "blue" | "red" | "gold";
  fullWidth?: boolean;
};

const toneClasses: Record<NonNullable<StatPillProps["tone"]>, string> = {
  neutral: "bg-white/5 text-[color:var(--text)]",
  blue: "bg-[rgba(60,140,255,0.28)] text-white",
  red: "bg-[rgba(255,60,60,0.28)] text-white",
  gold: "bg-[rgba(255,200,90,0.22)] text-white",
};

export default function StatPill({
  label,
  value,
  tone = "neutral",
  fullWidth = false,
}: StatPillProps) {
  return (
    <div
      className={`whitespace-nowrap rounded-full border border-[color:var(--line)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${toneClasses[tone]} ${
        fullWidth ? "w-full text-center" : "shrink-0"
      }`}
    >
      {label}: <span className="text-white">{value}</span>
    </div>
  );
}
