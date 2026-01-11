"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import useNsrcData from "@/hooks/useNsrcData";
import type { MatchLogRow } from "@/data/nsrcData";
import StatPill from "@/components/ui/StatPill";
import DataTable from "@/components/ui/DataTable";
import TwoLineText from "@/components/ui/TwoLineText";
import { splitName } from "@/utils/name";

export default function TeamResultsView() {
  const { status, data } = useNsrcData();
  const [expandedYears, setExpandedYears] = useState<Set<number>>(
    () => new Set()
  );
  const rows = useMemo(() => {
    return (data?.team_results || [])
      .slice()
      .sort((a, b) => b.year - a.year);
  }, [data]);

  const matchLogByYear = useMemo(() => {
    const map = new Map<number, MatchLogRow[]>();
    (data?.match_log ?? []).forEach((row) => {
      if (!map.has(row.year)) map.set(row.year, []);
      map.get(row.year)!.push(row);
    });
    return map;
  }, [data]);

  const winCounts = useMemo(() => {
    let cali = 0;
    let tex = 0;
    rows.forEach((row) => {
      if (row.winning_team === "Cali") cali += 1;
      if (row.winning_team === "Tex-Mex") tex += 1;
    });
    return { cali, tex };
  }, [rows]);

  if (status === "loading") {
    return (
      <div className="text-sm text-[color:var(--muted)]">
        Loading Team Results…
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-sm text-[color:var(--muted)]">
        Unable to load CSV data. Check the published sheet URLs.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <StatPill label="Tournaments" value={String(rows.length)} tone="neutral" />
        <StatPill label="Cali Wins" value={String(winCounts.cali)} tone="blue" />
        <StatPill label="Tex Wins" value={String(winCounts.tex)} tone="red" />
      </div>

      <DataTable columns={4} variant="centered">
          <thead>
            <tr className="bg-[rgba(11,18,32,0.95)] text-[color:var(--muted)]">
              <th className="px-3 py-2 text-left">Year</th>
              <th className="px-3 py-2 text-center">CA</th>
              <th className="px-3 py-2 text-center">TX</th>
              <th className="px-3 py-2 text-right">Trip</th>
            </tr>
          </thead>
          <tbody>
            {rows.flatMap((row) => {
              const isOpen = expandedYears.has(row.year);
              const ChevronIcon = isOpen ? ChevronUp : ChevronDown;
              const caliWins = row.cali_points > row.tex_points;
              const texWins = row.tex_points > row.cali_points;
              const out: ReactNode[] = [];

              out.push(
                <tr
                  key={row.year}
                  className="border-t border-[color:var(--line)] odd:bg-white/0 even:bg-white/5"
                  onClick={() =>
                    setExpandedYears((prev) => {
                      const next = new Set(prev);
                      if (next.has(row.year)) next.delete(row.year);
                      else next.add(row.year);
                      return next;
                    })
                  }
                >
                  <td className="px-3 py-2 text-left">
                    <div className="grid w-full grid-cols-[minmax(0,1fr)_12px] items-center gap-2">
                      <span className="min-w-0">
                        <div className="cell-two-line">
                          <div className="clamp-2 leading-tight">
                            {row.year}
                          </div>
                        </div>
                      </span>
                      <ChevronIcon className="h-3 w-3 shrink-0 text-[color:var(--muted)]" />
                    </div>
                  </td>
                  <td
                    className={`px-3 py-2 text-center ${
                      caliWins
                        ? "bg-[rgba(60,140,255,0.35)] font-semibold text-white"
                        : ""
                    }`}
                  >
                    {row.cali_points.toFixed(1)}
                  </td>
                  <td
                    className={`px-3 py-2 text-center ${
                      texWins
                        ? "bg-[rgba(255,60,60,0.35)] font-semibold text-white"
                        : ""
                    }`}
                  >
                    {row.tex_points.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 text-right text-[color:var(--muted)]">
                    <div className="cell-two-line justify-end">
                      <div className="clamp-2 text-right leading-tight">
                        {row.trip}
                      </div>
                    </div>
                  </td>
                </tr>
              );

              if (isOpen) {
                const yearRows = matchLogByYear.get(row.year) ?? [];

                const byRound = new Map<
                  string,
                  { round: number; format: string; cali: number; tex: number }
                >();
                yearRows.forEach((entry) => {
                  if (!Number.isFinite(entry.round) || !entry.format) return;
                  const key = `${entry.round}|${entry.format}`;
                  if (!byRound.has(key)) {
                    byRound.set(key, {
                      round: entry.round,
                      format: entry.format,
                      cali: 0,
                      tex: 0,
                    });
                  }
                  const group = byRound.get(key)!;
                  const div = entry.format === "Fourball" ? 2 : 1;
                  if (entry.team === "Cali")
                    group.cali += (entry.points ?? 0) / div;
                  if (entry.team === "Tex-Mex")
                    group.tex += (entry.points ?? 0) / div;
                });

                const roundRows = Array.from(byRound.values()).sort(
                  (a, b) => b.round - a.round
                );

                out.push(
                  <tr
                    key={`${row.year}-rounds`}
                    className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                  >
                    <td className="px-3 py-2 font-semibold" colSpan={4}>
                      <TwoLineText line1="Points by Round" mutedLine2={false} />
                    </td>
                  </tr>
                );

                roundRows.forEach((group) => {
                  out.push(
                    <tr
                      key={`${row.year}-${group.round}-${group.format}`}
                      className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                    >
                      <td className="px-3 py-2 text-left">
                        <TwoLineText
                          line1={`Rnd ${group.round}`}
                          line2={group.format}
                          mutedLine2={false}
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        {group.cali.toFixed(1)}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {group.tex.toFixed(1)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <TwoLineText line1="" align="right" />
                      </td>
                    </tr>
                  );
                });

                const byPlayer = new Map<
                  string,
                  { team: string; player: string; points: number; w: number; l: number; h: number }
                >();
                yearRows.forEach((entry) => {
                  if (!entry.player || !entry.team) return;
                  const key = `${entry.team}|${entry.player}`;
                  if (!byPlayer.has(key)) {
                    byPlayer.set(key, {
                      team: entry.team,
                      player: entry.player,
                      points: 0,
                      w: 0,
                      l: 0,
                      h: 0,
                    });
                  }
                  const agg = byPlayer.get(key)!;
                  agg.points += entry.points ?? 0;
                  if (entry.result === "Win") agg.w += 1;
                  else if (entry.result === "Loss") agg.l += 1;
                  else if (entry.result === "Halved") agg.h += 1;
                });

                const playerRows = Array.from(byPlayer.values()).sort((a, b) => {
                  const teamSort = a.team.localeCompare(b.team);
                  if (teamSort !== 0) return teamSort;
                  return b.points - a.points;
                });

                out.push(
                  <tr
                    key={`${row.year}-players`}
                    className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                  >
                    <td className="px-3 py-2 font-semibold" colSpan={4}>
                      <TwoLineText
                        line1="Points and Record by Player"
                        mutedLine2={false}
                      />
                    </td>
                  </tr>
                );

                playerRows.forEach((player) => {
                  const teamAbbr =
                    player.team === "Cali"
                      ? "CA"
                      : player.team === "Tex-Mex"
                      ? "TX"
                      : player.team;
                  const record = `${player.w}-${player.l}-${player.h}`;
                  const { first, last } = splitName(player.player);
                  out.push(
                    <tr
                      key={`${row.year}-${player.team}-${player.player}`}
                      className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                    >
                      <td className="px-3 py-2 text-left">
                        <TwoLineText line1={first} line2={last} prefix={teamAbbr} />
                      </td>
                      <td className="px-3 py-2 text-center">
                        {player.team === "Cali"
                          ? player.points.toFixed(1)
                          : ""}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {player.team === "Tex-Mex"
                          ? player.points.toFixed(1)
                          : ""}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <TwoLineText line1={record} align="right" mutedLine2={false} />
                      </td>
                    </tr>
                  );
                });
              }

              return out;
            })}
          </tbody>
      </DataTable>

      <p className="text-xs text-[color:var(--muted)]">
        Tap a year row to expand round totals and player records.
      </p>
    </div>
  );
}
