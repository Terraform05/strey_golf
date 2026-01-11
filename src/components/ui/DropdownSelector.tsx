"use client";

import { useEffect, useRef, useState } from "react";
import Selector from "@/components/ui/Selector";

type Option = {
  value: string;
  label?: string;
};

type DropdownSelectorProps = {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  fullWidth?: boolean;
  compact?: boolean;
};

export default function DropdownSelector({
  value,
  onChange,
  options,
  placeholder = "Select",
  fullWidth = true,
  compact = false,
}: DropdownSelectorProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [menuMinWidth, setMenuMinWidth] = useState<number>(0);

  const currentLabel =
    options.find((option) => option.value === value)?.label ?? value;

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
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 text-left"
          aria-expanded={open}
        >
          <span
            className={`${compact ? "text-[10px]" : "text-sm"} ${
              value ? "text-white" : "text-[color:var(--muted)]"
            }`}
          >
            {currentLabel || placeholder}
          </span>
          <span className="text-[color:var(--muted)]">▾</span>
        </button>
      </Selector>
      {open && (
        <div
          className="absolute z-40 mt-0 w-max rounded-b-xl border border-t-0 border-white/10 bg-[color:var(--card)] p-1 shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
          style={{ minWidth: menuMinWidth, maxWidth: "90vw" }}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-xs text-white hover:bg-white/5"
            >
              {option.label ?? option.value}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
