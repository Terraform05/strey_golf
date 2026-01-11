type DataTableProps = {
  children: React.ReactNode;
  columns: number;
  variant?: "centered" | "spread";
};

function buildWidths(columns: number, variant: DataTableProps["variant"]) {
  if (columns <= 0) return [];
  if (variant !== "centered") return [];
  if (columns === 4) return [30, 20, 20, 30];
  const width = 100 / columns;
  return Array.from({ length: columns }, () => width);
}

export default function DataTable({
  children,
  columns,
  variant = "spread",
}: DataTableProps) {
  const widths = buildWidths(columns, variant);
  const tableLayout =
    variant === "centered" ? "table-fixed" : "table-auto";
  return (
    <div className="overflow-hidden rounded-2xl border border-[color:var(--line)]">
      <table className={`table-base table-sticky w-full ${tableLayout} text-xs`}>
        {widths.length > 0 ? (
          <colgroup>
            {widths.map((width, index) => (
              <col key={`col-${index}`} style={{ width: `${width}%` }} />
            ))}
          </colgroup>
        ) : null}
        {children}
      </table>
    </div>
  );
}
