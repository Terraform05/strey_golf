"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import useNsrcData from "@/hooks/useNsrcData";
import AutocompleteSelector from "@/components/ui/AutocompleteSelector";
import StatPill from "@/components/ui/StatPill";
import DataTable from "@/components/ui/DataTable";
import TwoLineText from "@/components/ui/TwoLineText";
import { splitName } from "@/utils/name";
import { cmp, pct } from "@/utils/stats";

type SortState = {
  col: "player" | "wins" | "losses" | "pct" | null;
  dir: "asc" | "desc" | null;
};

const DEFAULT_SORT: SortState = { col: "wins", dir: "desc" };

function sortIndicator(sort: SortState, col: SortState["col"]): ReactNode {
  const activeCol = sort.col ?? DEFAULT_SORT.col;
  const activeDir = sort.dir ?? DEFAULT_SORT.dir;
  if (activeCol !== col) return null;
  const Icon = activeDir === "asc" ? ChevronUp : ChevronDown;
  return <Icon className="h-3 w-3" />;
}

function triToggleSort(sort: SortState, col: SortState["col"]): SortState {
  if (!col) return { col: null, dir: null };
  if (sort.col !== col) {
    return { col, dir: "desc" };
  }
  if (sort.dir === "desc") return { col, dir: "asc" };
  return { col: null, dir: null };
}

function parseYear(value: number) {
  return value > 0 ? value : null;
}

export default function PlayerResultsView() {
  const { status, data } = useNsrcData();
  const [selectedTrip, setSelectedTrip] = useState("All");
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [expandedPlayers, setExpandedPlayers] = useState<Set<string>>(
    () => new Set()
  );

  const rows = data?.player_results ?? [];

  const availableTrips = useMemo(() => {
    const set = new Set(
      rows
        .map((row) => row.trip)
        .filter((trip) => trip && trip.toLowerCase() !== "all")
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [rows]);

  useEffect(() => {
    if (selectedTrip !== "All" && !availableTrips.includes(selectedTrip)) {
      setSelectedTrip("All");
    }
  }, [availableTrips, selectedTrip]);

  const { totalsByPlayer, yearsByPlayer } = useMemo(() => {
    const totals = new Map<string, { wins: number; losses: number }>();
    const years = new Map<number, Map<string, { wins: number; losses: number; team: string }>>();

    let sawTotalsRow = false;

    rows.forEach((row) => {
      if (!row.player) return;
      if (selectedTrip !== "All" && row.trip !== selectedTrip) return;

      const year = parseYear(row.year);
      if (year) {
        if (!years.has(year)) years.set(year, new Map());
        const playerMap = years.get(year)!;
        if (!playerMap.has(row.player)) {
          playerMap.set(row.player, { wins: 0, losses: 0, team: row.team });
        }
        const agg = playerMap.get(row.player)!;
        agg.wins += row.wins;
        agg.losses += row.losses;
        if (!agg.team && row.team) agg.team = row.team;
        return;
      }

      sawTotalsRow = true;
      if (!totals.has(row.player)) totals.set(row.player, { wins: 0, losses: 0 });
      const agg = totals.get(row.player)!;
      agg.wins += row.wins;
      agg.losses += row.losses;
    });

    if (!sawTotalsRow) {
      years.forEach((playerMap) => {
        playerMap.forEach((agg, player) => {
          if (!totals.has(player)) totals.set(player, { wins: 0, losses: 0 });
          const total = totals.get(player)!;
          total.wins += agg.wins;
          total.losses += agg.losses;
        });
      });
    }

    const yearsByPlayer = new Map<string, Map<number, { wins: number; losses: number; team: string }>>();
    years.forEach((playerMap, year) => {
      playerMap.forEach((agg, player) => {
        if (!yearsByPlayer.has(player)) yearsByPlayer.set(player, new Map());
        yearsByPlayer.get(player)!.set(year, agg);
      });
    });

    return { totalsByPlayer: totals, yearsByPlayer };
  }, [rows, selectedTrip]);

  const players = useMemo(() => {
    const list = Array.from(totalsByPlayer.entries()).map(([player, agg]) => {
      const denom = agg.wins + agg.losses;
      return {
        player,
        wins: agg.wins,
        losses: agg.losses,
        pct: denom > 0 ? agg.wins / denom : 0,
      };
    });

    const sortCol = sort.col ?? DEFAULT_SORT.col;
    const sortDir = sort.dir ?? DEFAULT_SORT.dir;
    const dirMul = sortDir === "asc" ? 1 : -1;

    if (!sortCol) {
      return list.filter((p) => p.wins + p.losses > 0);
    }

    return list
      .filter((p) => p.wins + p.losses > 0)
      .sort((a, b) => {
        const primary = cmp(a[sortCol], b[sortCol]) * dirMul;
        if (primary !== 0) return primary;
        return a.player.localeCompare(b.player);
      });
  }, [totalsByPlayer, sort]);


  const winLeaderCount = useMemo(() => {
    let maxWins = 0;
    totalsByPlayer.forEach((agg) => {
      if (agg.wins > maxWins) maxWins = agg.wins;
    });
    return maxWins;
  }, [totalsByPlayer]);

  if (status === "loading") {
    return (
      <div className="text-sm text-[color:var(--muted)]">
        Loading Player Results…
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
      <div className="space-y-2 text-xs text-[color:var(--muted)]">
        <AutocompleteSelector
          listId="player-results-trip"
          value={selectedTrip}
          onChange={(value) => {
            setSelectedTrip(value || "All");
            setExpandedPlayers(new Set());
          }}
          label="Trip"
          placeholder="Search"
          options={["All", ...availableTrips]}
        />
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <StatPill
            label="Players"
            value={String(players.length)}
            tone="neutral"
          />
        </div>
      </div>

      <DataTable columns={4} variant="spread">
          <thead>
            <tr className="bg-[rgba(11,18,32,0.95)] text-[color:var(--muted)]">
              <th
                className="cursor-pointer px-3 py-2 text-left"
                onClick={() => setSort(triToggleSort(sort, "player"))}
              >
                <span className="inline-flex items-center gap-1">
                  Player {sortIndicator(sort, "player")}
                </span>
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-center"
                onClick={() => setSort(triToggleSort(sort, "wins"))}
              >
                <span className="inline-flex items-center gap-1">
                  NSRC Win {sortIndicator(sort, "wins")}
                </span>
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-center"
                onClick={() => setSort(triToggleSort(sort, "losses"))}
              >
                <span className="inline-flex items-center gap-1">
                  NSRC Loss {sortIndicator(sort, "losses")}
                </span>
              </th>
              <th
                className="cursor-pointer px-3 py-2 text-right"
                onClick={() => setSort(triToggleSort(sort, "pct"))}
              >
                <span className="inline-flex items-center gap-1">
                  Win% {sortIndicator(sort, "pct")}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {players.flatMap((player) => {
              const isOpen = expandedPlayers.has(player.player);
              const ChevronIcon = isOpen ? ChevronUp : ChevronDown;
              const yearList = Array.from(
                yearsByPlayer.get(player.player)?.entries() ?? []
              ).sort((a, b) => b[0] - a[0]);
              const { first, last } = splitName(player.player);

              const rows: ReactNode[] = [];

              const isLeader =
                winLeaderCount > 0 && player.wins === winLeaderCount;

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
                    <div className="grid w-full grid-cols-[minmax(0,1fr)_12px] items-center gap-2">
                      <span className="min-w-0">
                        <TwoLineText line1={first} line2={last} />
                      </span>
                      <ChevronIcon className="h-3 w-3 shrink-0 text-[color:var(--muted)]" />
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center">{player.wins}</td>
                  <td className="px-3 py-2 text-center">{player.losses}</td>
                  <td className="px-3 py-2 text-right">{pct(player.pct)}</td>
                </tr>
              );

              if (isOpen) {
                yearList.forEach(([year, agg]) => {
                  const denom = agg.wins + agg.losses;
                  if (denom <= 0) return;
                  rows.push(
                    <tr
                      key={`${player.player}-${year}`}
                      className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                    >
                      <td className="px-3 py-2 text-left">
                        <TwoLineText
                          line1={String(year)}
                          line2={agg.team ?? ""}
                          mutedLine2={false}
                        />
                      </td>
                      <td className="px-3 py-2 text-center">{agg.wins}</td>
                      <td className="px-3 py-2 text-center">{agg.losses}</td>
                      <td className="px-3 py-2 text-right">
                        {pct(agg.wins / denom)}
                      </td>
                    </tr>
                  );
                });
              }

              return rows;
            })}
          </tbody>
      </DataTable>

      <p className="text-xs text-[color:var(--muted)]">
        Tap a player row to expand yearly results.
      </p>
    </div>
  );
}
