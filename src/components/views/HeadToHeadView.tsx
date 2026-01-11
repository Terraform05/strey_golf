"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import useNsrcData from "@/hooks/useNsrcData";
import DropdownSelector from "@/components/ui/DropdownSelector";
import StatPill from "@/components/ui/StatPill";
import type { MatchLogRow } from "@/data/nsrcData";
import { cmp, fmtInt } from "@/utils/stats";

type SortState = {
  col: "player" | "w" | "l" | "h" | "ptsdiff" | null;
  dir: "asc" | "desc" | null;
};

const DEFAULT_SORT: SortState = { col: "ptsdiff", dir: "desc" };

function sortIndicator(sort: SortState, col: SortState["col"]) {
  const activeCol = sort.col ?? DEFAULT_SORT.col;
  const activeDir = sort.dir ?? DEFAULT_SORT.dir;
  if (activeCol !== col) return "";
  return activeDir === "asc" ? "^" : "v";
}

function triToggleSort(sort: SortState, col: SortState["col"]) {
  if (sort.col !== col) {
    return { col, dir: "asc" };
  }
  if (sort.dir === "asc") return { col, dir: "desc" };
  return { col: null, dir: null };
}

function ptsDiffClass(val: number) {
  if (!Number.isFinite(val)) return "";
  if (val >= 2) return "bg-[rgba(60,220,120,0.55)] text-white font-semibold";
  if (val > 0) return "bg-[rgba(60,220,120,0.28)] text-white font-semibold";
  if (val <= -2) return "bg-[rgba(255,80,80,0.55)] text-white font-semibold";
  if (val < 0) return "bg-[rgba(255,80,80,0.28)] text-white font-semibold";
  return "";
}

type H2HRow = {
  year: number;
  player: string;
  opponent: string;
  w: number;
  l: number;
  h: number;
  ptsdiff: number;
  match_id: string;
};

type OppAgg = {
  opp: string;
  w: number;
  l: number;
  h: number;
  ptsdiff: number;
};

function buildSinglesRows(matchRows: MatchLogRow[]) {
  const rows: H2HRow[] = matchRows
    .filter((row) => row.format === "Singles" && row.player && row.year)
    .map((row) => ({
      year: row.year,
      player: row.player,
      opponent: row.opponent,
      w: row.w,
      l: row.l,
      h: row.h,
      ptsdiff: row.ptsdiff,
      match_id: row.match_id || `${row.year}-${row.round}-${row.match}`,
    }));

  const byMatch = new Map<string, H2HRow[]>();
  rows.forEach((row) => {
    if (!byMatch.has(row.match_id)) byMatch.set(row.match_id, []);
    byMatch.get(row.match_id)!.push(row);
  });

  byMatch.forEach((entries) => {
    if (entries.length < 2) return;
    entries.forEach((row) => {
      if (row.opponent) return;
      const other = entries.find((entry) => entry !== row && entry.player);
      if (other) row.opponent = other.player;
    });
  });

  return rows;
}

export default function HeadToHeadView() {
  const { status, data } = useNsrcData();
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [expandedPlayers, setExpandedPlayers] = useState<Set<string>>(
    () => new Set()
  );

  const matchRows = data?.match_log ?? [];
  const singlesRows = useMemo(() => buildSinglesRows(matchRows), [matchRows]);

  const availableYears = useMemo(() => {
    const set = new Set(singlesRows.map((row) => row.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [singlesRows]);

  const collapsed = useMemo(() => {
    const rows =
      selectedYear === "All"
        ? singlesRows
        : singlesRows.filter((row) => row.year === Number(selectedYear));

    const byPlayer = new Map<
      string,
      {
        player: string;
        w: number;
        l: number;
        h: number;
        ptsdiff: number;
        opp: Map<string, OppAgg>;
      }
    >();

    rows.forEach((row) => {
      if (!byPlayer.has(row.player)) {
        byPlayer.set(row.player, {
          player: row.player,
          w: 0,
          l: 0,
          h: 0,
          ptsdiff: 0,
          opp: new Map(),
        });
      }
      const agg = byPlayer.get(row.player)!;
      agg.w += row.w || 0;
      agg.l += row.l || 0;
      agg.h += row.h || 0;
      agg.ptsdiff += row.ptsdiff || 0;

      if (row.opponent) {
        if (!agg.opp.has(row.opponent)) {
          agg.opp.set(row.opponent, {
            opp: row.opponent,
            w: 0,
            l: 0,
            h: 0,
            ptsdiff: 0,
          });
        }
        const oppAgg = agg.opp.get(row.opponent)!;
        oppAgg.w += row.w || 0;
        oppAgg.l += row.l || 0;
        oppAgg.h += row.h || 0;
        oppAgg.ptsdiff += row.ptsdiff || 0;
      }
    });

    const list = Array.from(byPlayer.values());
    const sortCol = sort.col ?? DEFAULT_SORT.col;
    const sortDir = sort.dir ?? DEFAULT_SORT.dir;
    const dirMul = sortDir === "asc" ? 1 : -1;

    return list.sort((a, b) => {
      const primary = cmp(a[sortCol], b[sortCol]) * dirMul;
      if (primary !== 0) return primary;
      return a.player.localeCompare(b.player);
    });
  }, [singlesRows, selectedYear, sort]);

  const ptsLeaderValue = useMemo(() => {
    let maxVal = 0;
    collapsed.forEach((player) => {
      if (player.ptsdiff > maxVal) maxVal = player.ptsdiff;
    });
    return maxVal;
  }, [collapsed]);

  if (status === "loading") {
    return (
      <div className="text-sm text-[color:var(--muted)]">
        Loading Head-to-Head…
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

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs text-[color:var(--muted)]">
        <DropdownSelector
          value={selectedYear}
          onChange={(value) => {
            setSelectedYear(value);
            setExpandedPlayers(new Set());
            setSort(DEFAULT_SORT);
          }}
          options={[
            { value: "All" },
            ...availableYears.map((year) => ({ value: String(year) })),
          ]}
          placeholder="Year"
          compact
          fullWidth={false}
        />
        <StatPill label="Format" value="Singles" tone="neutral" />
        <StatPill label="Players" value={String(collapsed.length)} tone="neutral" />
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
                className="cursor-pointer px-3 py-2 text-center"
                onClick={() => setSort(triToggleSort(sort, "w"))}
              >
                W {sortIndicator(sort, "w")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-center"
                onClick={() => setSort(triToggleSort(sort, "l"))}
              >
                L {sortIndicator(sort, "l")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-center"
                onClick={() => setSort(triToggleSort(sort, "h"))}
              >
                H {sortIndicator(sort, "h")}
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-center"
                onClick={() => setSort(triToggleSort(sort, "ptsdiff"))}
              >
                PtsDiff {sortIndicator(sort, "ptsdiff")}
              </th>
            </tr>
          </thead>
          <tbody>
            {collapsed.flatMap((player) => {
              const isOpen = expandedPlayers.has(player.player);
              const ChevronIcon = isOpen ? ChevronDown : ChevronRight;
              const rows: ReactNode[] = [];

              const isLeader =
                ptsLeaderValue > 0 && player.ptsdiff === ptsLeaderValue;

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
                  <td className="px-3 py-2 text-center">{fmtInt(player.w)}</td>
                  <td className="px-3 py-2 text-center">{fmtInt(player.l)}</td>
                  <td className="px-3 py-2 text-center">{fmtInt(player.h)}</td>
                  <td
                    className={`px-3 py-2 text-center ${ptsDiffClass(
                      player.ptsdiff
                    )}`}
                  >
                    {fmtInt(player.ptsdiff)}
                  </td>
                </tr>
              );

              if (isOpen) {
                const oppRows = Array.from(player.opp.values()).sort(
                  (a, b) => cmp(a.ptsdiff, b.ptsdiff) * -1 || cmp(a.opp, b.opp)
                );
                oppRows.forEach((opp) => {
                  rows.push(
                    <tr
                      key={`${player.player}-${opp.opp}`}
                      className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                    >
                      <td className="px-3 py-2 text-left">vs. {opp.opp}</td>
                      <td className="px-3 py-2 text-center">{fmtInt(opp.w)}</td>
                      <td className="px-3 py-2 text-center">{fmtInt(opp.l)}</td>
                      <td className="px-3 py-2 text-center">{fmtInt(opp.h)}</td>
                      <td
                        className={`px-3 py-2 text-center ${ptsDiffClass(
                          opp.ptsdiff
                        )}`}
                      >
                        {fmtInt(opp.ptsdiff)}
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
        Tap a player row to expand opponents.
      </p>
    </div>
  );
}
