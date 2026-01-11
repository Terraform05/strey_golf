"use client";

import { useEffect, useMemo, useState } from "react";

type TeamResultRow = {
  year: number;
  trip: string;
  location?: string;
  winning_team?: string;
  cali_points: number;
  tex_points: number;
};

type VaultResponse = {
  team_results: TeamResultRow[];
};

export default function TeamResultsView() {
  const [rows, setRows] = useState<TeamResultRow[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  useEffect(() => {
    let mounted = true;

    async function loadVault() {
      try {
        const res = await fetch("/api/vault");
        if (!res.ok) {
          throw new Error("Vault missing");
        }
        const data = (await res.json()) as VaultResponse;
        if (!mounted) return;
        const sorted = (data.team_results || [])
          .slice()
          .sort((a, b) => b.year - a.year);
        setRows(sorted);
        setStatus("ready");
      } catch (error) {
        if (!mounted) return;
        setStatus("error");
      }
    }

    loadVault();
    return () => {
      mounted = false;
    };
  }, []);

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
        No vault data yet. Run `python3 preprocess.py` to generate
        `data/nsrc_vault.json`.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-full border border-[color:var(--line)] bg-[rgba(60,140,255,0.3)] px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-white">
          Cali Wins: {winCounts.cali}
        </div>
        <div className="rounded-full border border-[color:var(--line)] bg-[rgba(255,60,60,0.3)] px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-white">
          Tex-Mex Wins: {winCounts.tex}
        </div>
      </div>

      <div className="text-xs text-[color:var(--muted)]">
        Tournaments: {rows.length}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[color:var(--line)]">
        <table className="w-full table-fixed border-collapse text-xs">
          <thead>
            <tr className="bg-[rgba(11,18,32,0.95)] text-[color:var(--muted)]">
              <th className="px-3 py-2 text-left">Year</th>
              <th className="px-3 py-2 text-center">CA</th>
              <th className="px-3 py-2 text-center">TX</th>
              <th className="px-3 py-2 text-right">Trip</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const caliWins = row.cali_points > row.tex_points;
              const texWins = row.tex_points > row.cali_points;

              return (
                <tr
                  key={row.year}
                  className="border-t border-[color:var(--line)] odd:bg-white/0 even:bg-white/5"
                >
                  <td className="px-3 py-2 text-left">{row.year}</td>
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
                    {row.trip}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
