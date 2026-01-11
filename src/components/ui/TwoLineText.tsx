type TwoLineTextProps = {
  line1: string;
  line2?: string;
  align?: "left" | "right" | "center";
  mutedLine2?: boolean;
  prefix?: string;
  suffix?: string;
};

const alignClass: Record<NonNullable<TwoLineTextProps["align"]>, string> = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
};

export default function TwoLineText({
  line1,
  line2 = "",
  align = "left",
  mutedLine2 = true,
  prefix,
  suffix,
}: TwoLineTextProps) {
  const hasLine1Content = Boolean(line1) || Boolean(prefix);
  const line1Value = line1 || (hasLine1Content ? "" : "x");
  const hasLine2Content = Boolean(line2) || Boolean(suffix);
  const line2Value = line2 || (hasLine2Content ? "" : "x");
  const alignStyles = alignClass[align];
  return (
    <div
      className={`flex h-full min-w-0 flex-col justify-center leading-tight ${alignStyles}`}
    >
      <div className={`scrollbar-none overflow-x-auto whitespace-nowrap ${alignStyles}`}>
        {prefix ? (
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[color:var(--muted)]">
            {prefix}
          </span>
        ) : null}
        <span className={hasLine1Content ? "" : "invisible"}>{line1Value}</span>
      </div>
      <div
        className={`scrollbar-none overflow-x-auto whitespace-nowrap ${alignStyles} ${
          mutedLine2 ? "text-[color:var(--muted)]" : ""
        } ${hasLine2Content ? "" : "invisible"}`}
      >
        <span>{line2Value}</span>
        {suffix ? <span className="ml-1 text-[color:var(--muted)]">{suffix}</span> : null}
      </div>
    </div>
  );
}
