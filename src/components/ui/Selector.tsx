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
      } rounded-xl border border-white/10 bg-black/40 text-white ${
        compact ? "px-2.5 py-1 text-[10px]" : "px-3 py-2 text-sm"
      } ${className}`}
    >
      {children}
    </div>
  );
}
