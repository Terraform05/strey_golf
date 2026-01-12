"use client";

import { useEffect, useMemo, useState } from "react";
import useNsrcData from "@/hooks/useNsrcData";
import AutocompleteSelector from "@/components/ui/AutocompleteSelector";
import StatPill from "@/components/ui/StatPill";
import { pct } from "@/utils/stats";

function findNemesis(
  matrix: Record<string, number> | undefined,
  dir: "min" | "max"
) {
  if (!matrix) return null;
  const entries = Object.entries(matrix);
  if (!entries.length) return null;
  const sorted = entries.sort((a, b) =>
    dir === "min" ? a[1] - b[1] : b[1] - a[1]
  );
  return { opponent: sorted[0][0], value: sorted[0][1] };
}

export default function PlayerBiosView() {
  const { status, data } = useNsrcData();
  const [selectedPlayer, setSelectedPlayer] = useState<string>("");
  const [report, setReport] = useState<any | null>(null);
  const [reportStatus, setReportStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");

  const players = useMemo(() => {
    return (data?.player_aggregates ?? []).slice().sort((a, b) => {
      return a.player.localeCompare(b.player);
    });
  }, [data]);

  const activePlayer = players.find(
    (player) => player.player === selectedPlayer
  );

  if (status === "loading") {
    return (
      <div className="text-sm text-[color:var(--muted)]">
        Loading player bios…
      </div>
    );
  }

  if (status === "error" || !data) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-sm text-[color:var(--muted)]">
        Unable to load CSV data. Check the published sheet URLs.
      </div>
    );
  }

  async function generateReport(player: typeof activePlayer) {
    if (!player || !data) return;
    const nemesis = findNemesis(data.h2h_matrix[player.player], "min");
    const patsy = findNemesis(data.h2h_matrix[player.player], "max");
    const payload = {
      player: player.player,
      tone: "locker-room",
      record: `${player.wins}-${player.losses}-${player.halves}`,
      points: player.points,
      ptPctg: player.pt_pctg,
      npd: player.npd,
      singlesPoints: player.singles.points,
      singlesNpd: player.singles.npd,
      fourballPoints: player.fourball.points,
      fourballNpd: player.fourball.npd,
      nemesis: nemesis?.opponent ?? "",
      patsy: patsy?.opponent ?? "",
    };

    setReportStatus("loading");
    try {
      const res = await fetch("/api/ai/scouting-report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("LLM error");
      const data = await res.json();
      setReport(data);
      setReportStatus("ready");
    } catch (error) {
      setReportStatus("error");
    }
  }

  useEffect(() => {
    if (!activePlayer) {
      setReport(null);
      setReportStatus("idle");
      return;
    }
    generateReport(activePlayer);
  }, [activePlayer]);

  return (
    <div className="space-y-4">
      <div className="space-y-2 text-xs text-[color:var(--muted)]">
        <AutocompleteSelector
          listId="player-bios-list"
          value={selectedPlayer}
          onChange={(value) => setSelectedPlayer(value)}
          options={players.map((player) => player.player)}
          label="Player"
          placeholder="Search"
        />
        {activePlayer && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <StatPill
              label="Career Matches"
              value={String(activePlayer.matches)}
              tone="neutral"
            />
          </div>
        )}
      </div>

      {!activePlayer ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-10 text-center text-sm text-[color:var(--muted)]">
          Select a player to view their bio and scouting report.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-4">
            <div className="font-display text-2xl tracking-wide text-white">
              {activePlayer.player}
            </div>
            <p className="mt-2 text-sm text-[color:var(--muted)]">
              Scouting report generated live. Expect sarcasm, stats, and a verdict.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">
                  Career Points
                </div>
                <div className="text-xl font-semibold text-white">
                  {activePlayer.points.toFixed(1)}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">
                  Pt %
                </div>
                <div className="text-xl font-semibold text-white">
                  {pct(activePlayer.pt_pctg)}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">
                  Record
                </div>
                <div className="text-xl font-semibold text-white">
                  {activePlayer.wins}-{activePlayer.losses}-{activePlayer.halves}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">
                  NPD
                </div>
                <div className="text-xl font-semibold text-white">
                  {activePlayer.npd.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white">
              {reportStatus === "loading" && "Generating scouting report…"}
              {reportStatus === "error" &&
                "Scouting report unavailable. Check your Gemini API key."}
              {reportStatus === "ready" && report && (
                <div className="space-y-3">
                  <div className="font-semibold">{report.headline}</div>
                  <div className="text-sm text-[color:var(--muted)]">
                    {report.summary}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
                        Strengths
                      </div>
                      <ul className="mt-1 text-sm">
                        {report.strengths?.map((item: string) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
                        Weaknesses
                      </div>
                      <ul className="mt-1 text-sm">
                        {report.weaknesses?.map((item: string) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
                    Verdict
                  </div>
                  <div className="text-sm">{report.verdict}</div>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-[color:var(--line)] bg-white/5 p-4">
            <div className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
              Splits
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">
                  Singles
                </div>
                <div className="mt-1 text-white">
                  Matches: {activePlayer.singles.matches} | Points:{" "}
                  {activePlayer.singles.points.toFixed(1)} | NPD:{" "}
                  {activePlayer.singles.npd.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">
                  Fourball
                </div>
                <div className="mt-1 text-white">
                  Matches: {activePlayer.fourball.matches} | Points:{" "}
                  {activePlayer.fourball.points.toFixed(1)} | NPD:{" "}
                  {activePlayer.fourball.npd.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="mt-5 text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
              Rivalry Snapshot
            </div>
            <div className="mt-2 space-y-2 text-sm text-white">
              <div>Daddy: {report?.nemesis || "No data"}</div>
              <div>Patsy: {report?.patsy || "No data"}</div>
            </div>
            <div className="mt-4 text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
              Signature Stats
            </div>
            <div className="mt-3 space-y-2 text-sm text-white">
              {report?.signatureStats?.map((stat: any) => (
                <div key={stat.label}>
                  {stat.label}: {stat.value}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
