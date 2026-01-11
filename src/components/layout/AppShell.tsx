"use client";

import { useMemo, useState } from "react";
import { VIEWS, type ViewId } from "@/data/views";

type AppShellProps = {
  activeView: ViewId;
  activeTitle: string;
  onViewChange: (id: ViewId) => void;
  children: React.ReactNode;
};

export default function AppShell({
  activeView,
  activeTitle,
  onViewChange,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = useMemo(() => VIEWS, []);

  return (
    <div className="min-h-screen text-[color:var(--text)]">
      <header className="sticky top-0 z-40 border-b border-[color:var(--line)] bg-[linear-gradient(180deg,rgba(11,18,32,0.98),rgba(11,18,32,0.8))] px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-display text-xl tracking-wide">{activeTitle}</h1>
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
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-[calc(env(safe-area-inset-bottom)+var(--ios-toolbar-pad))] pt-4">
        <section className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--card)] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
          {children}
        </section>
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
