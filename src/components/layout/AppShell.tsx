"use client";

import { useMemo, useState, type ReactNode } from "react";
import { VIEWS, type ViewId } from "@/data/views";
import useNsrcData from "@/hooks/useNsrcData";

type AppShellProps = {
  activeView: ViewId;
  activeTitle: string;
  onViewChange: (id: ViewId) => void;
  children: ReactNode;
};

export default function AppShell({
  activeView,
  activeTitle,
  onViewChange,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { refresh, refreshing, lastUpdated } = useNsrcData();

  const navItems = useMemo(() => VIEWS, []);

  return (
    <div className="min-h-screen text-[color:var(--text)]">
      <header className="sticky top-0 z-40 border-b border-[color:var(--line)] bg-[linear-gradient(180deg,rgba(11,18,32,0.98),rgba(11,18,32,0.8))] px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[color:var(--line)] bg-white/5">
              <img
                src="/icon.svg"
                alt="NSRC"
                className="h-full w-full rounded-xl object-cover"
              />
            </div>
            <div className="relative min-w-0">
              <h1 className="truncate font-display text-xl leading-none tracking-wide">
                {activeTitle}
              </h1>
              {lastUpdated && (
                <div className="pointer-events-none absolute left-0 top-full -translate-y-1 whitespace-nowrap text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">
                  {refreshing ? "Refreshing…" : "Updated"}{" "}
                  {lastUpdated.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refresh}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[color:var(--line)] bg-white/5 text-[color:var(--text)] transition hover:bg-white/10"
              aria-label="Refresh data"
              aria-busy={refreshing}
              disabled={refreshing}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`}
              >
                <path d="M21 12a9 9 0 1 1-3-6.7" />
                <polyline points="21 3 21 9 15 9" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[color:var(--line)] bg-white/5 text-[color:var(--text)] transition hover:bg-white/10"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="w-full px-4 pb-[calc(env(safe-area-inset-bottom)+var(--ios-toolbar-pad))] pt-4">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>

      <button
        type="button"
        aria-hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-40 bg-black/50 transition ${
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed right-0 top-0 z-50 h-[100svh] w-[min(340px,88vw)] border-l border-[color:var(--line)] bg-[rgba(11,18,32,0.98)] pb-[calc(env(safe-area-inset-bottom)+16px)] pt-[calc(env(safe-area-inset-top)+16px)] backdrop-blur transition-transform ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Navigation menu"
      >
        <div className="flex items-center justify-between border-b border-[color:var(--line)] px-4 pb-3">
          <div className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
            Views
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--line)] bg-white/5 text-[color:var(--text)] transition hover:bg-white/10"
            aria-label="Close menu"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="grid gap-2 px-4 pt-4">
          {navItems.map((view) => {
            const isActive = view.id === activeView;
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => {
                  onViewChange(view.id);
                  setDrawerOpen(false);
                }}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                  isActive
                    ? "border-white/30 bg-white/15 text-white"
                    : "border-[color:var(--line)] bg-white/5 text-[color:var(--text)] hover:bg-white/10"
                }`}
              >
                {view.title}
              </button>
            );
          })}
        </nav>
      </aside>
    </div>
  );
}
