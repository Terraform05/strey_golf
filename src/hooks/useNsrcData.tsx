"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { CSV_SOURCES } from "@/data/csvSources";
import type {
  MatchLogRow,
  NsrcData,
  PlayerResultRow,
  TeamResultRow,
} from "@/data/nsrcData";
import { fetchCsv, parseCsv } from "@/utils/csv";

type DataStatus = "loading" | "ready" | "error";

type DataState = {
  status: DataStatus;
  data: NsrcData | null;
  refreshing: boolean;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
};

const DataContext = createContext<DataState>({
  status: "loading",
  data: null,
  refreshing: false,
  lastUpdated: null,
  refresh: async () => {},
});

function toNumber(value: string) {
  const num = Number(String(value ?? "").trim());
  return Number.isFinite(num) ? num : 0;
}

function pickColumn(row: Record<string, string>, candidates: string[]) {
  for (const c of candidates) {
    if (c in row) return c;
  }
  return "";
}

function normalizeMatchLog(rows: Record<string, string>[]): MatchLogRow[] {
  if (!rows.length) return [];
  const sample = rows[0];
  const cols = {
    year: pickColumn(sample, ["Year"]),
    trip: pickColumn(sample, ["Trip"]),
    round: pickColumn(sample, ["Round"]),
    format: pickColumn(sample, ["Format"]),
    course: pickColumn(sample, ["Course"]),
    match: pickColumn(sample, ["Match"]),
    matchId: pickColumn(sample, ["Match_ID", "MatchId"]),
    player: pickColumn(sample, ["Player"]),
    team: pickColumn(sample, ["Team"]),
    strokes: pickColumn(sample, ["Strokes"]),
    opponent: pickColumn(sample, ["Opponent"]),
    result: pickColumn(sample, ["Result"]),
    points: pickColumn(sample, ["Points"]),
    w: pickColumn(sample, ["W"]),
    l: pickColumn(sample, ["L"]),
    h: pickColumn(sample, ["H"]),
    ptsdiff: pickColumn(sample, ["Pts_Diff", "PtsDiff"]),
  };

  return rows
    .map((row) => {
      const year = toNumber(row[cols.year]);
      if (!Number.isFinite(year) || !year) return null;

      const pointsRaw = String(row[cols.points] ?? "").trim();
      const points = pointsRaw ? Number(pointsRaw) : null;

      return {
        year,
        trip: String(row[cols.trip] ?? "").trim(),
        round: toNumber(row[cols.round]),
        format: String(row[cols.format] ?? "").trim(),
        course: String(row[cols.course] ?? "").trim(),
        match: toNumber(row[cols.match]),
        match_id: String(row[cols.matchId] ?? "").trim(),
        player: String(row[cols.player] ?? "").trim(),
        team: String(row[cols.team] ?? "").trim(),
        strokes: String(row[cols.strokes] ?? "").trim(),
        opponent: String(row[cols.opponent] ?? "").trim(),
        result: String(row[cols.result] ?? "").trim(),
        points: Number.isFinite(points) ? points : null,
        w: toNumber(row[cols.w]),
        l: toNumber(row[cols.l]),
        h: toNumber(row[cols.h]),
        ptsdiff: toNumber(row[cols.ptsdiff]),
      } satisfies MatchLogRow;
    })
    .filter(Boolean) as MatchLogRow[];
}

function normalizePlayerResults(rows: Record<string, string>[]): PlayerResultRow[] {
  if (!rows.length) return [];
  const sample = rows[0];
  const cols = {
    player: pickColumn(sample, ["Player", "Name"]),
    year: pickColumn(sample, ["Year", "YEAR", "year"]),
    trip: pickColumn(sample, ["Trip", "TRIP", "trip"]),
    team: pickColumn(sample, ["Team", "TEAM", "team"]),
    wins: pickColumn(sample, ["NSRC Wins", "Wins", "Win"]),
    losses: pickColumn(sample, ["NSRC Losses", "Losses", "Loss"]),
  };

  return rows
    .map((row) => {
      const player = String(row[cols.player] ?? "").trim();
      if (!player) return null;
      const yearValue = String(row[cols.year] ?? "").trim();
      return {
        player,
        year: yearValue ? Number(yearValue) : 0,
        trip: String(row[cols.trip] ?? "").trim(),
        team: String(row[cols.team] ?? "").trim(),
        wins: toNumber(row[cols.wins]),
        losses: toNumber(row[cols.losses]),
      } satisfies PlayerResultRow;
    })
    .filter(Boolean) as PlayerResultRow[];
}

function normalizeTeamResults(rows: Record<string, string>[]): TeamResultRow[] {
  if (!rows.length) return [];
  const sample = rows[0];
  const cols = {
    year: pickColumn(sample, ["Year"]),
    trip: pickColumn(sample, ["Trip"]),
    location: pickColumn(sample, ["Location"]),
    winningTeam: pickColumn(sample, ["Winning Team", "WinningTeam"]),
    cali: pickColumn(sample, ["Cali Points", "CaliPoints", "Cali"]),
    tex: pickColumn(sample, ["Tex-Mex Points", "Tex-Mex", "TexMexPoints", "TexMex"]),
  };

  return rows
    .map((row) => {
      const year = toNumber(row[cols.year]);
      if (!Number.isFinite(year) || !year) return null;
      return {
        year,
        trip: String(row[cols.trip] ?? "").trim(),
        location: String(row[cols.location] ?? "").trim(),
        winning_team: String(row[cols.winningTeam] ?? "").trim(),
        cali_points: toNumber(row[cols.cali]),
        tex_points: toNumber(row[cols.tex]),
      } satisfies TeamResultRow;
    })
    .filter(Boolean) as TeamResultRow[];
}

function buildPlayerAggregates(matchRows: MatchLogRow[]) {
  const byPlayer = new Map<
    string,
    {
      player: string;
      matches: number;
      points: number;
      wins: number;
      losses: number;
      halves: number;
      npd: number;
      singles: { matches: number; points: number; npd: number };
      fourball: { matches: number; points: number; npd: number };
    }
  >();

  matchRows.forEach((row) => {
    if (!row.player) return;
    if (!byPlayer.has(row.player)) {
      byPlayer.set(row.player, {
        player: row.player,
        matches: 0,
        points: 0,
        wins: 0,
        losses: 0,
        halves: 0,
        npd: 0,
        singles: { matches: 0, points: 0, npd: 0 },
        fourball: { matches: 0, points: 0, npd: 0 },
      });
    }

    const entry = byPlayer.get(row.player)!;
    entry.matches += 1;
    entry.points += row.points ?? 0;
    entry.wins += row.w;
    entry.losses += row.l;
    entry.halves += row.h;

    const isFourball = row.format.toLowerCase() === "fourball";
    const weight = isFourball ? 0.5 : 1;
    entry.npd += row.ptsdiff * weight;

    const bucket = isFourball ? entry.fourball : entry.singles;
    bucket.matches += 1;
    bucket.points += row.points ?? 0;
    bucket.npd += row.ptsdiff * weight;
  });

  return Array.from(byPlayer.values())
    .map((entry) => ({
      ...entry,
      pt_pctg: entry.matches > 0 ? Number((entry.points / entry.matches).toFixed(4)) : 0,
    }))
    .sort((a, b) => b.points - a.points);
}

function buildH2HMatrix(matchRows: MatchLogRow[]) {
  const byMatch = new Map<string, MatchLogRow[]>();
  matchRows.forEach((row) => {
    if (!row.match_id) return;
    if (!byMatch.has(row.match_id)) byMatch.set(row.match_id, []);
    byMatch.get(row.match_id)!.push(row);
  });

  const h2h: Record<string, Record<string, number>> = {};
  byMatch.forEach((rows) => {
    if (rows.length < 2) return;
    const format = rows[0].format.trim().toLowerCase();
    const weight = format === "fourball" ? 0.5 : 1;

    const teamMap = new Map<string, MatchLogRow[]>();
    rows.forEach((row) => {
      if (!row.team || !row.player) return;
      if (!teamMap.has(row.team)) teamMap.set(row.team, []);
      teamMap.get(row.team)!.push(row);
    });

    if (teamMap.size !== 2) return;
    const teams = Array.from(teamMap.values());
    const teamA = teams[0];
    const teamB = teams[1];

    teamA.forEach((a) => {
      teamB.forEach((b) => {
        const aVal = (a.points ?? 0) * weight;
        const bVal = (b.points ?? 0) * weight;
        h2h[a.player] ||= {};
        h2h[b.player] ||= {};
        h2h[a.player][b.player] = (h2h[a.player][b.player] ?? 0) + (aVal - bVal);
        h2h[b.player][a.player] = (h2h[b.player][a.player] ?? 0) + (bVal - aVal);
      });
    });
  });

  return h2h;
}

async function loadData(): Promise<NsrcData> {
  const [matchCsv, playerCsv, teamCsv] = await Promise.all([
    fetchCsv(CSV_SOURCES.masterMatchLog),
    fetchCsv(CSV_SOURCES.masterPlayerResults),
    fetchCsv(CSV_SOURCES.masterTeamResults),
  ]);

  const matchRows = normalizeMatchLog(parseCsv(matchCsv));
  const playerRows = normalizePlayerResults(parseCsv(playerCsv));
  const teamRows = normalizeTeamResults(parseCsv(teamCsv));

  return {
    match_log: matchRows,
    player_results: playerRows,
    team_results: teamRows,
    player_aggregates: buildPlayerAggregates(matchRows),
    h2h_matrix: buildH2HMatrix(matchRows),
  };
}

export function NsrcDataProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<DataStatus>("loading");
  const [data, setData] = useState<NsrcData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    let mounted = true;
    setStatus("loading");

    loadData()
      .then((payload) => {
        if (!mounted) return;
        setData(payload);
        setStatus("ready");
        setLastUpdated(new Date());
      })
      .catch(() => {
        if (!mounted) return;
        setStatus("error");
      });

    return () => {
      mounted = false;
    };
  }, []);

  async function refresh() {
    setRefreshing(true);
    try {
      const payload = await loadData();
      setData(payload);
      setStatus("ready");
      setLastUpdated(new Date());
    } catch (error) {
      setStatus("error");
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <DataContext.Provider
      value={{ status, data, refreshing, lastUpdated, refresh }}
    >
      {children}
    </DataContext.Provider>
  );
}

export default function useNsrcData() {
  return useContext(DataContext);
}
