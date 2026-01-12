"use client";

import { useMemo, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import useNsrcData from "@/hooks/useNsrcData";
import DropdownSelector from "@/components/ui/DropdownSelector";
import AutocompleteSelector from "@/components/ui/AutocompleteSelector";

type Mode = "sportscenter" | "locker-room";

type OutputEntry = {
  id: string;
  title: string;
  content: string;
  status: "loading" | "ready" | "error";
};

export default function AiView() {
  const { data } = useNsrcData();
  const [mode, setMode] = useState<Mode>("sportscenter");
  const [entries, setEntries] = useState<OutputEntry[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [selectedPlayer, setSelectedPlayer] = useState<string>("");
  const [matchupA, setMatchupA] = useState<string>("");
  const [matchupB, setMatchupB] = useState<string>("");
  const [question, setQuestion] = useState<string>("");
  const [drawerExpanded, setDrawerExpanded] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [dragOffset, setDragOffset] = useState<number>(0);
  const dragStartY = useRef<number | null>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  const header = useMemo(
    () =>
      mode === "sportscenter"
        ? "SportsCenter Mode"
        : "NSSportsCenter (Locker Room) Mode",
    [mode]
  );

  const combinedOutput = useMemo(() => {
    if (!entries.length) return "";
    return entries
      .filter((entry) => entry.status === "ready")
      .map((entry) => entry.content)
      .join("\n\n---\n\n");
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

  async function generateOutput(
    title: string,
    type: "trip-summary" | "player-profile" | "matchup" | "qa",
    dataContext: string,
    questionText?: string
  ) {
    const id = `${title}-${Date.now()}`;
    setEntries((prev) => [
      { id, title, content: "Generating…", status: "loading" },
      ...prev,
    ]);
    setDrawerExpanded(true);

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type,
          tone: mode,
          dataContext,
          question: questionText,
        }),
      });
      if (!res.ok) throw new Error("AI generate failed");
      const data = await res.json();
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id
            ? { ...entry, content: data.text || "", status: "ready" }
            : entry
        )
      );
    } catch (error) {
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id
            ? { ...entry, content: "Generation failed.", status: "error" }
            : entry
        )
      );
    }
  }

  function buildTripContext() {
    if (!data || !selectedYear) return "No data available.";
    const year = Number(selectedYear);
    const teamRow = data.team_results.find((row) => row.year === year);
    const yearRows = data.match_log.filter((row) => row.year === year);

    const roundTotals = new Map<string, { cali: number; tex: number }>();
    yearRows.forEach((row) => {
      const key = `Round ${row.round} - ${row.format}`;
      if (!roundTotals.has(key)) roundTotals.set(key, { cali: 0, tex: 0 });
      const group = roundTotals.get(key)!;
      const div = row.format === "Fourball" ? 2 : 1;
      if (row.team === "Cali") group.cali += (row.points ?? 0) / div;
      if (row.team === "Tex-Mex") group.tex += (row.points ?? 0) / div;
    });

    const playerTotals = new Map<
      string,
      { points: number; w: number; l: number; h: number }
    >();
    yearRows.forEach((row) => {
      if (!playerTotals.has(row.player)) {
        playerTotals.set(row.player, { points: 0, w: 0, l: 0, h: 0 });
      }
      const agg = playerTotals.get(row.player)!;
      agg.points += row.points ?? 0;
      agg.w += row.w;
      agg.l += row.l;
      agg.h += row.h;
    });
    const sortedPlayers = Array.from(playerTotals.entries())
      .map(([player, agg]) => ({ player, ...agg }))
      .sort((a, b) => b.points - a.points);

    const contextLines = [
      `Year: ${selectedYear}`,
      teamRow
        ? `Trip: ${teamRow.trip} | Location: ${teamRow.location} | Final: Cali ${teamRow.cali_points} - Tex-Mex ${teamRow.tex_points}`
        : "Trip: Unknown",
      "Round totals:",
      ...Array.from(roundTotals.entries()).map(
        ([label, totals]) =>
          `${label}: Cali ${totals.cali.toFixed(1)} / Tex-Mex ${totals.tex.toFixed(1)}`
      ),
      "Top players by points:",
      ...sortedPlayers
        .slice(0, 6)
        .map((p) => `${p.player}: ${p.points.toFixed(1)} (${p.w}-${p.l}-${p.h})`),
    ];

    return contextLines.join("\n");
  }

  function buildPlayerContext(playerName: string) {
    if (!data) return "No data available.";
    const player = data.player_aggregates.find(
      (row) => row.player === playerName
    );
    if (!player) return "Player not found.";
    const nemesis = data.h2h_matrix[player.player]
      ? Object.entries(data.h2h_matrix[player.player]).sort(
          (a, b) => a[1] - b[1]
        )[0]?.[0]
      : "";
    const patsy = data.h2h_matrix[player.player]
      ? Object.entries(data.h2h_matrix[player.player]).sort(
          (a, b) => b[1] - a[1]
        )[0]?.[0]
      : "";

    return [
      `Player: ${player.player}`,
      `Record: ${player.wins}-${player.losses}-${player.halves}`,
      `Career Points: ${player.points.toFixed(1)} | Pt%: ${(player.pt_pctg * 100).toFixed(1)}% | NPD: ${player.npd.toFixed(2)}`,
      `Singles: ${player.singles.points.toFixed(1)} pts, NPD ${player.singles.npd.toFixed(2)}`,
      `Fourball: ${player.fourball.points.toFixed(1)} pts, NPD ${player.fourball.npd.toFixed(2)}`,
      `Nemesis: ${nemesis || "Unknown"} | Patsy: ${patsy || "Unknown"}`,
    ].join("\n");
  }

  function buildMatchupContext(a: string, b: string) {
    if (!data) return "No data available.";
    const aContext = buildPlayerContext(a);
    const bContext = buildPlayerContext(b);
    return `Matchup:\n${aContext}\n\n${bContext}`;
  }

  function toggleReadAloud() {
    if (!combinedOutput || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(combinedOutput);
    utterance.rate = mode === "sportscenter" ? 1 : 0.95;
    utterance.pitch = mode === "sportscenter" ? 1.1 : 0.9;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    speechRef.current = utterance;
    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function onHandleTouchStart(event: React.TouchEvent<HTMLButtonElement>) {
    dragStartY.current = event.touches[0].clientY;
    setDragOffset(0);
  }

  function onHandleTouchMove(event: React.TouchEvent<HTMLButtonElement>) {
    if (dragStartY.current == null) return;
    const currentY = event.touches[0].clientY;
    const delta = currentY - dragStartY.current;
    setDragOffset(delta);
  }

  function onHandleTouchEnd() {
    const threshold = 60;
    if (dragOffset > threshold) {
      setDrawerExpanded(false);
    } else if (dragOffset < -threshold) {
      setDrawerExpanded(true);
    }
    setDragOffset(0);
    dragStartY.current = null;
  }

  return (
    <div
      className="space-y-4"
      style={{
        paddingBottom: drawerExpanded
          ? "calc(env(safe-area-inset-bottom) + 48vh)"
          : "calc(env(safe-area-inset-bottom) + 60px)",
      }}
    >
      <div className="flex flex-wrap items-center justify-end gap-3">
        <div className="flex w-full overflow-hidden rounded-full border border-[color:var(--line)] bg-white/5">
          <button
            type="button"
            onClick={() => setMode("sportscenter")}
            className={`flex-1 px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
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
            className={`flex-1 px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
              mode === "locker-room"
                ? "bg-white/15 text-white"
                : "text-[color:var(--muted)]"
            }`}
          >
            Locker-Room
          </button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-3">
          <div className="text-[10px] uppercase tracking-[0.18em] text-white/70">
            Year Recap
          </div>
          <div className="mt-3 grid gap-3 text-sm text-white">
            <DropdownSelector
              value={selectedYear}
              onChange={setSelectedYear}
              options={yearOptions.map((year) => ({ value: year }))}
              label="Year"
              placeholder="Select"
            />
            <button
              type="button"
              onClick={() =>
                generateOutput("Trip Recap", "trip-summary", buildTripContext())
              }
              disabled={!selectedYear}
              className={`min-h-[26px] rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                selectedYear
                  ? "border-white/20 bg-white/15 text-white"
                  : "cursor-not-allowed border-white/10 bg-white/5 text-[color:var(--muted)]"
              }`}
            >
              Generate
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-3">
          <div className="text-[10px] uppercase tracking-[0.18em] text-white/70">
            Player Profile
          </div>
          <div className="mt-3 grid gap-3 text-sm text-white">
            <AutocompleteSelector
              listId="ai-player-list"
              value={selectedPlayer}
              onChange={setSelectedPlayer}
              options={playerOptions}
              label="Player"
              placeholder="Search"
            />
            <button
              type="button"
              onClick={() =>
                generateOutput(
                  "Player Profile",
                  "player-profile",
                  buildPlayerContext(selectedPlayer)
                )
              }
              disabled={!selectedPlayer}
              className={`min-h-[26px] rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                selectedPlayer
                  ? "border-white/20 bg-white/15 text-white"
                  : "cursor-not-allowed border-white/10 bg-white/5 text-[color:var(--muted)]"
              }`}
            >
              Generate
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-3">
          <div className="text-[10px] uppercase tracking-[0.18em] text-white/70">
            Pre-Round Matchup
          </div>
          <div className="mt-3 grid gap-3 text-sm text-white">
            <AutocompleteSelector
              listId="ai-matchup-list"
              value={matchupA}
              onChange={setMatchupA}
              options={playerOptions}
              label="Matchup A"
              placeholder="Search"
            />
            <AutocompleteSelector
              listId="ai-matchup-list"
              value={matchupB}
              onChange={setMatchupB}
              options={playerOptions}
              label="Matchup B"
              placeholder="Search"
            />
            <button
              type="button"
              onClick={() =>
                generateOutput(
                  "Pre-Round Matchup",
                  "matchup",
                  buildMatchupContext(matchupA, matchupB)
                )
              }
              disabled={!matchupA || !matchupB}
              className={`min-h-[26px] rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                matchupA && matchupB
                  ? "border-white/20 bg-white/15 text-white"
                  : "cursor-not-allowed border-white/10 bg-white/5 text-[color:var(--muted)]"
              }`}
            >
              Generate
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-3">
          <div className="text-[10px] uppercase tracking-[0.18em] text-white/70">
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
                generateOutput("Q + A", "qa", buildTripContext(), question)
              }
              disabled={!question.trim()}
              className={`min-h-[26px] rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                question.trim()
                  ? "border-white/20 bg-white/15 text-white"
                  : "cursor-not-allowed border-white/10 bg-white/5 text-[color:var(--muted)]"
              }`}
            >
              Generate
            </button>
          </div>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30">
        <div
          className="flex w-full flex-col overflow-hidden border-t border-[color:var(--line)] bg-[rgba(7,11,20,0.96)] shadow-[0_-18px_40px_rgba(0,0,0,0.4)] backdrop-blur transition-[height] duration-200"
          style={{
            height: drawerExpanded ? "60vh" : "44px",
          }}
        >
          <button
            type="button"
            onClick={() => setDrawerExpanded((prev) => !prev)}
            onTouchStart={onHandleTouchStart}
            onTouchMove={onHandleTouchMove}
            onTouchEnd={onHandleTouchEnd}
            className="flex w-full touch-none items-center justify-center border-b border-white/10 py-3"
            aria-expanded={drawerExpanded}
          >
            <span className="h-1.5 w-16 rounded-full bg-white/25" />
          </button>

          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
              Output
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleReadAloud}
                aria-label={isSpeaking ? "Stop reading aloud" : "Read aloud"}
                aria-pressed={isSpeaking}
                disabled={!combinedOutput}
                className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white transition hover:bg-white/20 ${
                  !combinedOutput ? "cursor-not-allowed opacity-60" : ""
                }`}
              >
                {isSpeaking ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined" && "speechSynthesis" in window) {
                    window.speechSynthesis.cancel();
                  }
                  setIsSpeaking(false);
                  setEntries([]);
                }}
                className="rounded-full border border-white/10 bg-transparent px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-[color:var(--muted)]"
              >
                Clear
              </button>
            </div>
          </div>

          <div
            className={`flex-1 overflow-y-auto px-4 py-3 text-sm text-[color:var(--text)] ${
              drawerExpanded ? "pb-[calc(env(safe-area-inset-bottom)+12px)]" : ""
            }`}
          >
            {entries.length ? (
              <div className="space-y-4">
                {entries.map((entry) => (
                  <div key={entry.id}>
                    <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
                      {entry.title}
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-[color:var(--text)]">
                      {entry.content}
                    </pre>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[color:var(--muted)]">
                Generated outputs appear here. Tap the handle to expand.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
