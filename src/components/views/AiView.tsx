"use client";

import { useMemo, useState } from "react";
import useNsrcData from "@/hooks/useNsrcData";

type Mode = "sportscenter" | "locker-room";

type OutputEntry = {
  id: string;
  title: string;
  content: string;
};

function buildPlaceholder(title: string, summary: string) {
  return `${title}\n\n${summary}\n\nLLM generation is not wired yet. This will call the model and stream output here.`;
}

export default function AiView() {
  const { data } = useNsrcData();
  const [mode, setMode] = useState<Mode>("sportscenter");
  const [entries, setEntries] = useState<OutputEntry[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [selectedPlayer, setSelectedPlayer] = useState<string>("");
  const [matchupA, setMatchupA] = useState<string>("");
  const [matchupB, setMatchupB] = useState<string>("");
  const [question, setQuestion] = useState<string>("");

  const header = useMemo(
    () =>
      mode === "sportscenter"
        ? "SportsCenter Mode"
        : "NSSportsCenter (Locker Room) Mode",
    [mode]
  );

  const combinedOutput = useMemo(() => {
    if (!entries.length) return "";
    return entries.map((entry) => entry.content).join("\n\n---\n\n");
  }, [entries]);

  const yearOptions = useMemo(() => {
    const set = new Set<number>();
    (data?.match_log ?? []).forEach((row) => {
      if (Number.isFinite(row.year)) set.add(row.year);
    });
    return Array.from(set).sort((a, b) => b - a).map(String);
  }, [data]);


  const playerOptions = useMemo(() => {
    const set = new Set<string>();
    (data?.player_aggregates ?? []).forEach((row) => {
      if (row.player) set.add(row.player);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [data]);

  function pushOutput(title: string, summary: string) {
    const content = buildPlaceholder(title, summary);
    setEntries((prev) => [
      {
        id: `${title}-${Date.now()}`,
        title,
        content,
      },
      ...prev,
    ]);
  }

  function readAloud() {
    if (!combinedOutput || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(combinedOutput);
    utterance.rate = mode === "sportscenter" ? 1 : 0.95;
    utterance.pitch = mode === "sportscenter" ? 1.1 : 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-display text-2xl tracking-wide text-white">
            AI View
          </div>
          <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
            {header}
          </div>
        </div>
        <div className="inline-flex overflow-hidden rounded-full border border-[color:var(--line)] bg-white/5">
          <button
            type="button"
            onClick={() => setMode("sportscenter")}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
              mode === "sportscenter"
                ? "bg-white/15 text-white"
                : "text-[color:var(--muted)]"
            }`}
          >
            SportsCenter
          </button>
          <button
            type="button"
            onClick={() => setMode("locker-room")}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
              mode === "locker-room"
                ? "bg-white/15 text-white"
                : "text-[color:var(--muted)]"
            }`}
          >
            NSSportsCenter
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-4">
          <div className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
            Year Recap
          </div>
          <div className="mt-3 grid gap-3 text-sm text-white">
            <select
              value={selectedYear}
              onChange={(event) => setSelectedYear(event.target.value)}
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
            >
              <option value="">Select year</option>
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                pushOutput(
                  "Trip Recap",
                  `Generate a full round-by-round recap for ${selectedYear || "the selected year"}, with MVPs, rivals, and team totals.`
                )
              }
              className="rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white"
            >
              Generate
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-4">
          <div className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
            Player Profile
          </div>
          <div className="mt-3 grid gap-3 text-sm text-white">
            <input
              list="ai-player-list"
              value={selectedPlayer}
              onChange={(event) => setSelectedPlayer(event.target.value)}
              placeholder="Search player"
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
            />
            <datalist id="ai-player-list">
              {playerOptions.map((player) => (
                <option key={player} value={player} />
              ))}
            </datalist>
            <button
              type="button"
              onClick={() =>
                pushOutput(
                  "Player Profile",
                  `Generate a scouting report for ${selectedPlayer || "the selected player"} with history, strengths, and nemesis callouts.`
                )
              }
              className="rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white"
            >
              Generate
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-4">
          <div className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
            Pre-Round Matchup
          </div>
          <div className="mt-3 grid gap-3 text-sm text-white">
            <input
              list="ai-matchup-list"
              value={matchupA}
              onChange={(event) => setMatchupA(event.target.value)}
              placeholder="Search player A"
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
            />
            <input
              list="ai-matchup-list"
              value={matchupB}
              onChange={(event) => setMatchupB(event.target.value)}
              placeholder="Search player B"
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
            />
            <datalist id="ai-matchup-list">
              {playerOptions.map((player) => (
                <option key={player} value={player} />
              ))}
            </datalist>
            <button
              type="button"
              onClick={() =>
                pushOutput(
                  "Pre-Round Matchup",
                  `Generate a predictive preview for ${matchupA || "Player A"} vs ${matchupB || "Player B"} with historical trends and key matchups.`
                )
              }
              className="rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white"
            >
              Generate
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-4">
          <div className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
            Q + A
          </div>
          <div className="mt-3 grid gap-3 text-sm text-white">
            <textarea
              placeholder="Ask a question about any player, matchup, or year."
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              className="min-h-[110px] rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
            />
            <button
              type="button"
              onClick={() =>
                pushOutput(
                  "Q + A",
                  question
                    ? `Answer: ${question}`
                    : "Answer the question with stats, references, and a witty tone."
                )
              }
              className="rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white"
            >
              Generate
            </button>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-[color:var(--line)] bg-black/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
            Output
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={readAloud}
              className="rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white"
            >
              Read Aloud
            </button>
            <button
              type="button"
              onClick={() => setEntries([])}
              className="rounded-full border border-white/10 bg-transparent px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[color:var(--muted)]"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="mt-3 max-h-[45vh] overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-[color:var(--text)]">
          {combinedOutput ? (
            <pre className="whitespace-pre-wrap font-sans">{combinedOutput}</pre>
          ) : (
            <p className="text-[color:var(--muted)]">
              Generated outputs will appear here. Tap “Read Aloud” to play the
              full script on iPhone Safari.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
