type SelectorProps = {
  children: React.ReactNode;
  fullWidth?: boolean;
  compact?: boolean;
  className?: string;
};

export default function Selector({
  children,
  fullWidth = true,
  compact = false,
  className = "",
}: SelectorProps) {
  return (
    <div
      className={`relative ${
        fullWidth ? "w-full" : "inline-flex"
      } flex min-h-[26px] items-center rounded-full border border-[color:var(--line)] bg-white/5 text-white leading-none ${
        compact ? "px-2.5 py-1 text-[10px]" : "px-3 py-1 text-[10px]"
      } ${className}`}
    >
      {children}
    </div>
  );
}
