"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import useNsrcData from "@/hooks/useNsrcData";
import DropdownSelector from "@/components/ui/DropdownSelector";
import StatPill from "@/components/ui/StatPill";
import type { MatchLogRow } from "@/data/nsrcData";
import { cmp, pct, pointsFromResult } from "@/utils/stats";

type SortState = {
  col:
    | "player"
    | "matches"
    | "points"
    | "wins"
    | "losses"
    | "halves"
    | "pct"
    | null;
  dir: "asc" | "desc" | null;
};

const DEFAULT_SORT: SortState = { col: "points", dir: "desc" };

function sortIndicator(sort: SortState, col: SortState["col"]) {
  const activeCol = sort.col ?? DEFAULT_SORT.col;
  const activeDir = sort.dir ?? DEFAULT_SORT.dir;
  if (activeCol !== col) return "";
  return activeDir === "asc" ? "^" : "v";
}

function triToggleSort(sort: SortState, col: SortState["col"]) {
  if (sort.col !== col) {
    return { col, dir: "desc" };
  }
  if (sort.dir === "desc") return { col, dir: "asc" };
  return { col: null, dir: null };
}

type Agg = {
  wins: number;
  losses: number;
  halves: number;
  points: number;
};

function aggInit(): Agg {
  return { wins: 0, losses: 0, halves: 0, points: 0 };
}

function aggAdd(agg: Agg, row: MatchLogRow) {
  if (row.result === "Win") agg.wins += 1;
  else if (row.result === "Loss") agg.losses += 1;
  else if (row.result === "Halved") agg.halves += 1;

  const points =
    row.points != null ? row.points : pointsFromResult(row.result);
  agg.points += points;
}

function finalizeAgg(agg: Agg) {
  const matches = agg.wins + agg.losses + agg.halves;
  const pctVal = matches > 0 ? agg.points / matches : 0;
  return { ...agg, matches, pct: pctVal };
}

export default function PlayerMatchHistoryView() {
  const { status, data } = useNsrcData();
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [format, setFormat] = useState<string>("Both");
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [expandedPlayers, setExpandedPlayers] = useState<Set<string>>(
    () => new Set()
  );

  const matchRows = data?.match_log ?? [];

  const availableYears = useMemo(() => {
    const set = new Set(
      matchRows.map((row) => row.year).filter((year) => Number.isFinite(year))
    );
    return Array.from(set).sort((a, b) => b - a);
  }, [matchRows]);

  useEffect(() => {
    if (
      selectedYear !== "All" &&
      !availableYears.includes(Number(selectedYear))
    ) {
      setSelectedYear("All");
    }
  }, [availableYears, selectedYear]);

  const teamByPlayerYear = useMemo(() => {
    const counts = new Map<string, Map<number, Map<string, number>>>();

    matchRows.forEach((row) => {
      if (!row.player || !row.team || !Number.isFinite(row.year)) return;
      if (!counts.has(row.player)) counts.set(row.player, new Map());
      const yearMap = counts.get(row.player)!;
      if (!yearMap.has(row.year)) yearMap.set(row.year, new Map());
      const teamMap = yearMap.get(row.year)!;
      teamMap.set(row.team, (teamMap.get(row.team) ?? 0) + 1);
    });

    const out = new Map<string, Map<number, string>>();
    counts.forEach((yearMap, player) => {
      const playerMap = new Map<number, string>();
      yearMap.forEach((teamMap, year) => {
        let bestTeam = "";
        let bestCount = -1;
        teamMap.forEach((count, team) => {
          if (count > bestCount) {
            bestCount = count;
            bestTeam = team;
          }
        });
        if (bestTeam) playerMap.set(year, bestTeam);
      });
      out.set(player, playerMap);
    });

    return out;
  }, [matchRows]);

  const filteredRows = useMemo(() => {
    return matchRows.filter((row) => {
      const formatPass =
        format === "Both"
          ? row.format === "Singles" || row.format === "Fourball"
          : row.format === format;
      const yearPass =
        selectedYear === "All" ? true : row.year === Number(selectedYear);
      return formatPass && yearPass;
    });
  }, [matchRows, format, selectedYear]);

  const { players, playerYearAgg } = useMemo(() => {
    const playerAgg = new Map<string, Agg>();
    const byYear = new Map<string, Map<number, Agg>>();

    filteredRows.forEach((row) => {
      if (!playerAgg.has(row.player)) playerAgg.set(row.player, aggInit());
      aggAdd(playerAgg.get(row.player)!, row);

      if (!byYear.has(row.player)) byYear.set(row.player, new Map());
      const yearMap = byYear.get(row.player)!;
      if (!yearMap.has(row.year)) yearMap.set(row.year, aggInit());
      aggAdd(yearMap.get(row.year)!, row);
    });

    let list = Array.from(playerAgg.entries()).map(([player, agg]) => {
      const final = finalizeAgg(agg);
      return {
        player,
        matches: final.matches,
        points: final.points,
        wins: final.wins,
        losses: final.losses,
        halves: final.halves,
        pct: final.pct,
      };
    });

    const sortCol = sort.col ?? DEFAULT_SORT.col;
    const sortDir = sort.dir ?? DEFAULT_SORT.dir;
    const dirMul = sortDir === "asc" ? 1 : -1;

    list = list
      .filter((player) => player.matches > 0)
      .sort((a, b) => {
        const primary = cmp(a[sortCol], b[sortCol]) * dirMul;
        if (primary !== 0) return primary;
        return a.player.localeCompare(b.player);
      });

    return { players: list, playerYearAgg: byYear };
  }, [filteredRows, sort]);

  const pointsLeaderValue = useMemo(() => {
    let maxPoints = 0;
    players.forEach((player) => {
      if (player.points > maxPoints) maxPoints = player.points;
    });
    return maxPoints;
  }, [players]);

  if (status === "loading") {
    return (
      <div className="text-sm text-[color:var(--muted)]">Loading data…</div>
    );
  }

  if (status === "error" || !data) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-sm text-[color:var(--muted)]">
        Unable to load CSV data. Check the published sheet URLs.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs text-[color:var(--muted)]">
        <DropdownSelector
          value={selectedYear}
          onChange={(value) => {
            setSelectedYear(value);
            setExpandedPlayers(new Set());
          }}
          options={[
            { value: "All" },
            ...availableYears.map((year) => ({ value: String(year) })),
          ]}
          placeholder="Year"
          compact
          fullWidth={false}
        />
        <DropdownSelector
          value={format}
          onChange={(value) => {
            setFormat(value);
            setExpandedPlayers(new Set());
          }}
          options={[
            { value: "Both" },
            { value: "Fourball" },
            { value: "Singles" },
          ]}
          placeholder="Format"
          compact
          fullWidth={false}
        />
        <StatPill label="Players" value={String(players.length)} tone="neutral" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[color:var(--line)]">
        <table className="table-base table-sticky w-full table-fixed text-xs">
          <thead>
            <tr className="bg-[rgba(11,18,32,0.95)] text-[color:var(--muted)]">
              <th
                className="cursor-pointer px-3 py-2 text-left"
                onClick={() => setSort(triToggleSort(sort, "player"))}
              >
                Player {sortIndicator(sort, "player")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-right"
                onClick={() => setSort(triToggleSort(sort, "matches"))}
              >
                M {sortIndicator(sort, "matches")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-right"
                onClick={() => setSort(triToggleSort(sort, "points"))}
              >
                Pts {sortIndicator(sort, "points")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-right"
                onClick={() => setSort(triToggleSort(sort, "wins"))}
              >
                W {sortIndicator(sort, "wins")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-right"
                onClick={() => setSort(triToggleSort(sort, "losses"))}
              >
                L {sortIndicator(sort, "losses")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-right"
                onClick={() => setSort(triToggleSort(sort, "halves"))}
              >
                H {sortIndicator(sort, "halves")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-right"
                onClick={() => setSort(triToggleSort(sort, "pct"))}
              >
                Pts% {sortIndicator(sort, "pct")}
              </th>
            </tr>
          </thead>
          <tbody>
            {players.flatMap((player) => {
              const isOpen = expandedPlayers.has(player.player);
              const ChevronIcon = isOpen ? ChevronDown : ChevronRight;
              const yearMap = playerYearAgg.get(player.player);
              const yearList = Array.from(yearMap?.entries() ?? []).sort(
                (a, b) => b[0] - a[0]
              );

              const rows: ReactNode[] = [];
              const isLeader =
                pointsLeaderValue > 0 && player.points === pointsLeaderValue;

              rows.push(
                <tr
                  key={player.player}
                  className={`border-t border-[color:var(--line)] odd:bg-white/0 even:bg-white/5 ${
                    isLeader ? "bg-[rgba(255,200,90,0.18)] text-white" : ""
                  }`}
                  onClick={() =>
                    setExpandedPlayers((prev) => {
                      const next = new Set(prev);
                      if (next.has(player.player)) next.delete(player.player);
                      else next.add(player.player);
                      return next;
                    })
                  }
                >
                  <td className="px-3 py-2 text-left">
                    <ChevronIcon className="mr-2 h-3 w-3 text-[color:var(--muted)]" />
                    {player.player}
                  </td>
                  <td className="px-3 py-2 text-right">{player.matches}</td>
                  <td className="px-3 py-2 text-right">
                    {player.points.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 text-right">{player.wins}</td>
                  <td className="px-3 py-2 text-right">{player.losses}</td>
                  <td className="px-3 py-2 text-right">{player.halves}</td>
                  <td className="px-3 py-2 text-right">{pct(player.pct)}</td>
                </tr>
              );

              if (isOpen) {
                yearList.forEach(([year, agg]) => {
                  const final = finalizeAgg(agg);
                  if (final.matches <= 0) return;
                  const team =
                    teamByPlayerYear.get(player.player)?.get(year) ?? "";
                  const label = team ? `${year} - ${team}` : `${year}`;
                  rows.push(
                    <tr
                      key={`${player.player}-${year}`}
                      className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                    >
                      <td className="px-3 py-2 text-left">{label}</td>
                      <td className="px-3 py-2 text-right">{final.matches}</td>
                      <td className="px-3 py-2 text-right">
                        {final.points.toFixed(1)}
                      </td>
                      <td className="px-3 py-2 text-right">{final.wins}</td>
                      <td className="px-3 py-2 text-right">{final.losses}</td>
                      <td className="px-3 py-2 text-right">{final.halves}</td>
                      <td className="px-3 py-2 text-right">
                        {pct(final.pct)}
                      </td>
                    </tr>
                  );
                });
              }

              return rows;
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-[color:var(--muted)]">
        Tap a player row to expand yearly stats.
      </p>
    </div>
  );
}
