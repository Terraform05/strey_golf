type PlaceholderViewProps = {
  title: string;
};

export default function PlaceholderView({ title }: PlaceholderViewProps) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-6 py-10 text-center">
      <p className="font-display text-2xl tracking-wide text-white">{title}</p>
      <p className="mt-3 text-sm text-[color:var(--muted)]">
        View under construction. Data wiring lands next.
      </p>
    </div>
  );
}
