"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Selector from "@/components/ui/Selector";

type AutocompleteSelectorProps = {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  label?: string;
  placeholder?: string;
  listId: string;
  fullWidth?: boolean;
  compact?: boolean;
};

export default function AutocompleteSelector({
  value,
  onChange,
  options,
  label,
  placeholder = "Search",
  listId,
  fullWidth = true,
  compact = false,
}: AutocompleteSelectorProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [menuMinWidth, setMenuMinWidth] = useState<number>(0);

  const filtered = useMemo(() => {
    const rawQuery = value.trim().toLowerCase();
    const hasExactMatch = options.some(
      (option) => option.toLowerCase() === rawQuery
    );
    const query = hasExactMatch ? "" : rawQuery;
    if (!query) return options;
    return options.filter((option) => option.toLowerCase().includes(query));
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
        className=""
      >
        <div
          className="flex w-full items-center gap-2"
          onClick={() => inputRef.current?.focus()}
        >
          {label ? (
            <span
              className={`whitespace-nowrap uppercase tracking-[0.12em] text-[color:var(--muted)] ${
                compact ? "text-[10px]" : "text-[10px]"
              }`}
            >
              {label}
            </span>
          ) : null}
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            className={`h-full w-full bg-transparent outline-none pr-6 ${
              compact ? "text-[10px]" : "text-[10px]"
            } ${value ? "text-white" : "text-[color:var(--muted)]"}`}
          />
        </div>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className={`absolute top-1/2 -translate-y-1/2 text-[color:var(--muted)] ${
            compact ? "right-2.5" : "right-3"
          }`}
          aria-label="Toggle options"
        >
          ▾
        </button>
      </Selector>
      {open && filtered.length > 0 && (
        <div
          className="absolute left-0 top-full z-40 mt-1 w-full max-h-[45vh] overflow-y-auto rounded-2xl border border-white/10 bg-[color:var(--card)] p-1 shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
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
              className="w-full rounded-lg px-3 py-2 text-left text-xs text-white hover:bg-white/5 whitespace-normal break-words"
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
