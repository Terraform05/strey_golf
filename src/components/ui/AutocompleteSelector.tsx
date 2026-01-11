"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Selector from "@/components/ui/Selector";

type AutocompleteSelectorProps = {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  listId: string;
  fullWidth?: boolean;
  compact?: boolean;
};

export default function AutocompleteSelector({
  value,
  onChange,
  options,
  placeholder = "Search",
  listId,
  fullWidth = true,
  compact = false,
}: AutocompleteSelectorProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [menuMinWidth, setMenuMinWidth] = useState<number>(0);

  const filtered = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) return options.slice(0, 12);
    return options
      .filter((option) => option.toLowerCase().includes(query))
      .slice(0, 12);
  }, [options, value]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  useEffect(() => {
    if (!open || !wrapperRef.current) return;
    setMenuMinWidth(wrapperRef.current.offsetWidth);
  }, [open]);

  return (
    <div
      ref={wrapperRef}
      className={`relative ${
        fullWidth ? "w-full" : "inline-flex"
      } shrink-0`}
    >
      <Selector
        fullWidth={fullWidth}
        compact={compact}
        className={open ? "rounded-b-none" : ""}
      >
        <input
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className={`h-full w-full bg-transparent outline-none ${
            compact ? "text-[10px]" : "text-sm"
          } ${
            value ? "text-white" : "text-[color:var(--muted)]"
          }`}
        />
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--muted)]"
          aria-label="Toggle options"
        >
          ▾
        </button>
      </Selector>
      {open && filtered.length > 0 && (
        <div
          className="absolute z-40 mt-0 w-max rounded-b-xl border border-t-0 border-white/10 bg-[color:var(--card)] p-1 shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
          style={{ minWidth: menuMinWidth, maxWidth: "90vw" }}
        >
          {filtered.map((option) => (
            <button
              key={`${listId}-${option}`}
              type="button"
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-xs text-white hover:bg-white/5"
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
