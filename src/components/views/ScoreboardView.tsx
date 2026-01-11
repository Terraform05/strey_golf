"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import useNsrcData from "@/hooks/useNsrcData";
import DropdownSelector from "@/components/ui/DropdownSelector";
import StatPill from "@/components/ui/StatPill";
import DataTable from "@/components/ui/DataTable";
import TwoLineText from "@/components/ui/TwoLineText";
import { splitName } from "@/utils/name";
import type { MatchLogRow } from "@/data/nsrcData";

type ScoreboardViewProps = {
  lockToLatest?: boolean;
};

type RoundGroup = {
  key: string;
  round: number;
  format: string;
  course: string;
  caliPts: number;
  texPts: number;
};

function sumTeamPoints(rows: MatchLogRow[], team: string) {
  return rows.reduce((total, row) => {
    if (row.team !== team) return total;
    const div = row.format === "Fourball" ? 2 : 1;
    return total + ((row.points ?? 0) / div);
  }, 0);
}

function buildRoundGroups(rows: MatchLogRow[]) {
  const groups = new Map<string, RoundGroup>();

  rows.forEach((row) => {
    if (!Number.isFinite(row.round) || !row.format) return;
    const key = `${row.round}|${row.format}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        round: row.round,
        format: row.format,
        course: row.course || "",
        caliPts: 0,
        texPts: 0,
      });
    }

    const group = groups.get(key)!;
    if (!group.course && row.course) group.course = row.course;
    const div = row.format === "Fourball" ? 2 : 1;
    if (row.team === "Cali") group.caliPts += (row.points ?? 0) / div;
    if (row.team === "Tex-Mex") group.texPts += (row.points ?? 0) / div;
  });

  return Array.from(groups.values()).sort((a, b) => b.round - a.round);
}

export default function ScoreboardView({ lockToLatest = false }: ScoreboardViewProps) {
  const { status, data } = useNsrcData();
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set());
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const matchRows = data?.match_log ?? [];

  const availableYears = useMemo(() => {
    const set = new Set(
      matchRows.map((row) => row.year).filter((year) => Number.isFinite(year))
    );
    return Array.from(set).sort((a, b) => b - a);
  }, [matchRows]);

  useEffect(() => {
    if (lockToLatest) return;
    if (selectedYear && !availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0] ?? null);
    }
  }, [availableYears, selectedYear, lockToLatest]);

  const year = useMemo(() => {
    if (!availableYears.length) return null;
    if (lockToLatest) return availableYears[0];
    return selectedYear ?? availableYears[0];
  }, [availableYears, selectedYear, lockToLatest]);

  const yearRows = useMemo(() => {
    if (!year) return [];
    return matchRows.filter((row) => row.year === year);
  }, [matchRows, year]);

  const roundGroups = useMemo(() => buildRoundGroups(yearRows), [yearRows]);

  const roundLeaderValue = useMemo(() => {
    let maxPoints = 0;
    roundGroups.forEach((group) => {
      const total = Math.max(group.caliPts, group.texPts);
      if (total > maxPoints) maxPoints = total;
    });
    return maxPoints;
  }, [roundGroups]);

  if (status === "loading") {
    return (
      <div className="text-sm text-[color:var(--muted)]">
        Loading Scoreboard…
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

  if (!year) {
    return (
      <div className="text-sm text-[color:var(--muted)]">
        No scoreboard data yet.
      </div>
    );
  }

  const trip = yearRows.find((row) => row.trip)?.trip ?? "";
  const caliTotal = sumTeamPoints(yearRows, "Cali");
  const texTotal = sumTeamPoints(yearRows, "Tex-Mex");

  return (
    <div className="space-y-4">
      <div className="space-y-2 text-xs text-[color:var(--muted)]">
        {!lockToLatest && (
          <DropdownSelector
            value={String(year)}
            onChange={(value) => {
              setSelectedYear(Number(value));
              setExpandedKeys(new Set());
            }}
            label="Year"
            placeholder="Select"
            options={availableYears.map((value) => ({ value: String(value) }))}
          />
        )}
        {lockToLatest && (
          <div className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white">
            Year: {year}
          </div>
        )}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <StatPill label="Trip" value={trip || "—"} tone="neutral" />
          <StatPill label="Matches" value={String(yearRows.length)} tone="neutral" />
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <StatPill
          label="Cali Points"
          value={caliTotal.toFixed(1)}
          tone="blue"
          fullWidth
        />
        <StatPill
          label="Tex-Mex Points"
          value={texTotal.toFixed(1)}
          tone="red"
          fullWidth
        />
      </div>

      <DataTable columns={4} variant="centered">
          <thead>
            <tr className="bg-[rgba(11,18,32,0.95)] text-[color:var(--muted)]">
              <th className="px-3 py-2 text-left">Round/Player</th>
              <th className="px-3 py-2 text-center">CA</th>
              <th className="px-3 py-2 text-center">TX</th>
              <th className="px-3 py-2 text-right">Trip</th>
            </tr>
          </thead>
          <tbody>
            {roundGroups.flatMap((group) => {
              const isOpen = expandedKeys.has(group.key);
              const ChevronIcon = isOpen ? ChevronUp : ChevronDown;
              const rows: ReactNode[] = [];

              const isLeader =
                roundLeaderValue > 0 &&
                Math.max(group.caliPts, group.texPts) === roundLeaderValue;

              rows.push(
                <tr
                  key={group.key}
                  className={`border-t border-[color:var(--line)] odd:bg-white/0 even:bg-white/5 ${
                    isLeader ? "bg-[rgba(255,200,90,0.18)] text-white" : ""
                  }`}
                  onClick={() =>
                    setExpandedKeys((prev) => {
                      const next = new Set(prev);
                      if (next.has(group.key)) next.delete(group.key);
                      else next.add(group.key);
                      return next;
                    })
                  }
                >
                  <td className="px-3 py-2 text-left">
                    <div className="grid w-full grid-cols-[minmax(0,1fr)_12px] items-center gap-2">
                      <span className="min-w-0">
                        <TwoLineText
                          line1={`Rnd ${group.round}`}
                          line2={group.format}
                          mutedLine2={false}
                        />
                      </span>
                      <ChevronIcon className="h-3 w-3 text-[color:var(--muted)]" />
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center bg-[rgba(60,140,255,0.35)] font-semibold text-white">
                    {group.caliPts.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 text-center bg-[rgba(255,60,60,0.35)] font-semibold text-white">
                    {group.texPts.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 text-right text-[color:var(--muted)]">
                    <div className="cell-two-line justify-end">
                      <div className="clamp-2 text-right leading-tight">
                        {group.course}
                      </div>
                    </div>
                  </td>
                </tr>
              );

              if (isOpen) {
                const subset = yearRows.filter(
                  (row) => row.round === group.round && row.format === group.format
                );
                const byMatch = new Map<string, MatchLogRow[]>();
                subset.forEach((row) => {
                  const key =
                    row.match_id?.trim() ||
                    `${row.round}|${row.format}|${row.match}`;
                  if (!byMatch.has(key)) byMatch.set(key, []);
                  byMatch.get(key)!.push(row);
                });

                const matchKeys = Array.from(byMatch.keys()).sort((a, b) => {
                  const ra = byMatch.get(a)?.[0];
                  const rb = byMatch.get(b)?.[0];
                  const ma = Number(ra?.match);
                  const mb = Number(rb?.match);
                  if (Number.isFinite(ma) && Number.isFinite(mb)) return ma - mb;
                  return a.localeCompare(b);
                });

                matchKeys.forEach((key) => {
                  const matchRows = byMatch.get(key) ?? [];
                  const cali = matchRows.filter((row) => row.team === "Cali");
                  const tex = matchRows.filter((row) => row.team === "Tex-Mex");

                  cali.sort((a, b) => a.player.localeCompare(b.player));
                  tex.sort((a, b) => a.player.localeCompare(b.player));

                  if (group.format === "Singles") {
                    const c = cali[0];
                    const t = tex[0];
                    const cName = splitName(c?.player ?? "");
                    const tName = splitName(t?.player ?? "");
                    rows.push(
                      <tr
                        key={`${key}-s`}
                        className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                      >
                        <td className="px-3 py-2 text-left">
                          <TwoLineText
                            line1={cName.first}
                            line2={cName.last}
                            suffix={c?.strokes ?? ""}
                          />
                        </td>
                        <td
                          className={`px-3 py-2 text-center ${
                            c?.result === "Win"
                              ? "bg-[rgba(60,140,255,0.35)] font-semibold text-white"
                              : ""
                          }`}
                        >
                          {c?.result ?? ""}
                        </td>
                        <td
                          className={`px-3 py-2 text-center ${
                            t?.result === "Win"
                              ? "bg-[rgba(255,60,60,0.35)] font-semibold text-white"
                              : ""
                          }`}
                        >
                          {t?.result ?? ""}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <TwoLineText
                            line1={tName.first}
                            line2={tName.last}
                            suffix={t?.strokes ?? ""}
                            align="right"
                          />
                        </td>
                      </tr>
                    );
                    return;
                  }

                  const badCounts = !(cali.length === 2 && tex.length === 2);
                  const caliRes1 = cali[0]?.result ?? "";
                  const caliRes2 = cali[1]?.result ?? "";
                  const texRes1 = tex[0]?.result ?? "";
                  const texRes2 = tex[1]?.result ?? "";
                  const caliMismatch = cali.length === 2 && caliRes1 !== caliRes2;
                  const texMismatch = tex.length === 2 && texRes1 !== texRes2;
                  const hasError = badCounts || caliMismatch || texMismatch;

                  const mergedCaliText = hasError ? "ERROR" : caliRes1;
                  const mergedTexText = hasError ? "ERROR" : texRes1;

                  const caliCellClass = hasError
                    ? "bg-[rgba(255,170,0,0.35)] text-white font-semibold"
                    : mergedCaliText === "Win"
                    ? "bg-[rgba(60,140,255,0.35)] font-semibold text-white"
                    : "";
                  const texCellClass = hasError
                    ? "bg-[rgba(255,170,0,0.35)] text-white font-semibold"
                    : mergedTexText === "Win"
                    ? "bg-[rgba(255,60,60,0.35)] font-semibold text-white"
                    : "";

                  for (let i = 0; i < 2; i += 1) {
                    const c = cali[i];
                    const t = tex[i];
                    const cName = splitName(c?.player ?? "");
                    const tName = splitName(t?.player ?? "");
                    rows.push(
                      <tr
                        key={`${key}-f-${i}`}
                        className="border-t border-[color:var(--line)] text-[color:var(--muted)]"
                      >
                        <td className="px-3 py-2 text-left">
                          <TwoLineText
                            line1={cName.first}
                            line2={cName.last}
                            suffix={c?.strokes ?? ""}
                          />
                        </td>
                        {i === 0 && (
                          <td
                            className={`px-3 py-2 text-center ${caliCellClass}`}
                            rowSpan={2}
                          >
                            {mergedCaliText}
                          </td>
                        )}
                        {i === 0 && (
                          <td
                            className={`px-3 py-2 text-center ${texCellClass}`}
                            rowSpan={2}
                          >
                            {mergedTexText}
                          </td>
                        )}
                        <td className="px-3 py-2 text-right">
                          <TwoLineText
                            line1={tName.first}
                            line2={tName.last}
                            suffix={t?.strokes ?? ""}
                            align="right"
                          />
                        </td>
                      </tr>
                    );
                  }
                });
              }

              return rows;
            })}
          </tbody>
      </DataTable>

      <p className="text-xs text-[color:var(--muted)]">
        Tap a round row to expand match details.
      </p>
    </div>
  );
}
