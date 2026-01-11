"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { COURSE_FILES, LOGO_FILES } from "@/data/media";

type Mode = "logos" | "courses";

function parseFilename(name: string) {
  const match = name.match(/^(Logo|Course)\d+\s*-\s*(\d{4})\s*-\s*(.+)\.(jpg|jpeg|png)$/i);
  if (!match) return { year: "", title: name };
  return { year: match[2], title: match[3] };
}

export default function LogosMapsView() {
  const [mode, setMode] = useState<Mode>("logos");
  const [index, setIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const files = mode === "logos" ? LOGO_FILES : COURSE_FILES;
  const current = files[index] ?? "";
  const info = useMemo(() => parseFilename(current), [current]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollTo({ left: 0, behavior: "auto" });
  }, [mode]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  function onScroll() {
    const carousel = carouselRef.current;
    if (!carousel) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      const slideWidth = carousel.clientWidth + 12;
      const idx = Math.round(carousel.scrollLeft / slideWidth);
      setIndex(Math.max(0, Math.min(idx, files.length - 1)));
    });
  }

  if (!files.length) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-sm text-[color:var(--muted)]">
        <div className="font-display text-xl tracking-wide text-white">
          Gallery Coming Soon
        </div>
        <p className="mt-2">
          Drop images into `public/img/` and list the filenames in
          `src/data/media.ts`. This view will auto-populate when files are
          added.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-xs text-[color:var(--muted)]">
        <div className="inline-flex overflow-hidden rounded-full border border-[color:var(--line)] bg-white/5">
          <button
            type="button"
            onClick={() => {
              setMode("logos");
              setIndex(0);
            }}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
              mode === "logos" ? "bg-white/15 text-white" : "text-[color:var(--muted)]"
            }`}
          >
            Logos
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("courses");
              setIndex(0);
            }}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
              mode === "courses" ? "bg-white/15 text-white" : "text-[color:var(--muted)]"
            }`}
          >
            Course Maps
          </button>
        </div>
        <div>
          {mode === "logos" ? "Logos" : "Course Maps"}: {index + 1} /{" "}
          {files.length}
        </div>
      </div>

      <div
        ref={carouselRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-2xl border border-[color:var(--line)] bg-black/20 p-2"
      >
        {files.map((file) => {
          const src = `/img/${encodeURI(file)}`;
          const meta = parseFilename(file);
          const alt = meta.year ? `${meta.year} - ${meta.title}` : meta.title;
          return (
            <div key={file} className="flex w-full shrink-0 snap-center items-center justify-center">
              <img
                src={src}
                alt={alt}
                className="h-[70vh] max-h-[70vh] w-full rounded-xl object-contain"
                loading="lazy"
              />
            </div>
          );
        })}
      </div>

      <div className="text-center">
        <div className="text-lg font-semibold text-white">{info.year}</div>
        <div className="text-sm text-[color:var(--muted)]">{info.title}</div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {files.map((file, idx) => (
          <button
            key={file}
            type="button"
            onClick={() => {
              setIndex(idx);
              const carousel = carouselRef.current;
              if (!carousel) return;
              const slideWidth = carousel.clientWidth + 12;
              carousel.scrollTo({ left: idx * slideWidth, behavior: "smooth" });
            }}
            className={`h-16 w-20 flex-shrink-0 overflow-hidden rounded-xl border ${
              idx === index
                ? "border-white/60"
                : "border-[color:var(--line)]"
            }`}
          >
            <img
              src={`/img/${encodeURI(file)}`}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
