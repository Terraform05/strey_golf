#!/usr/bin/env python3
import argparse
import json
from datetime import datetime
from io import StringIO
from pathlib import Path

import pandas as pd
import requests

CSV_URLS = {
    "master_match_log": "https://docs.google.com/spreadsheets/d/e/2PACX-1vRHHJf5JjoRNkO4wkTzgq_Uf4Wcye3HOghJ3HePez8gfnaeASLGvHqrsECYRQGSVfANqcxqL59KgkmL/pub?gid=0&single=true&output=csv",
    "master_player_results": "https://docs.google.com/spreadsheets/d/e/2PACX-1vRHHJf5JjoRNkO4wkTzgq_Uf4Wcye3HOghJ3HePez8gfnaeASLGvHqrsECYRQGSVfANqcxqL59KgkmL/pub?gid=1256859448&single=true&output=csv",
    "master_team_results": "https://docs.google.com/spreadsheets/d/e/2PACX-1vRHHJf5JjoRNkO4wkTzgq_Uf4Wcye3HOghJ3HePez8gfnaeASLGvHqrsECYRQGSVfANqcxqL59KgkmL/pub?gid=1987375919&single=true&output=csv",
}


def fetch_csv(url: str) -> pd.DataFrame:
    res = requests.get(url, timeout=30)
    res.raise_for_status()
    return pd.read_csv(StringIO(res.text), dtype=str).fillna("")


def pick_col(df: pd.DataFrame, *candidates: str) -> str:
    for name in candidates:
        if name in df.columns:
            return name
    return ""


def to_num(value: str) -> float:
    try:
        return float(str(value).strip())
    except ValueError:
        return 0.0


def normalize_match_log(df: pd.DataFrame) -> list[dict]:
    cols = {
        "year": pick_col(df, "Year"),
        "trip": pick_col(df, "Trip"),
        "round": pick_col(df, "Round"),
        "format": pick_col(df, "Format"),
        "course": pick_col(df, "Course"),
        "match": pick_col(df, "Match"),
        "match_id": pick_col(df, "Match_ID", "MatchId"),
        "player": pick_col(df, "Player"),
        "team": pick_col(df, "Team"),
        "strokes": pick_col(df, "Strokes"),
        "opponent": pick_col(df, "Opponent"),
        "result": pick_col(df, "Result"),
        "points": pick_col(df, "Points"),
        "w": pick_col(df, "W"),
        "l": pick_col(df, "L"),
        "h": pick_col(df, "H"),
        "ptsdiff": pick_col(df, "Pts_Diff", "PtsDiff"),
    }

    rows = []
    for _, row in df.iterrows():
        year = int(to_num(row.get(cols["year"], "")))
        if not year:
            continue

        rows.append(
            {
                "year": year,
                "trip": str(row.get(cols["trip"], "")).strip(),
                "round": int(to_num(row.get(cols["round"], ""))),
                "format": str(row.get(cols["format"], "")).strip(),
                "course": str(row.get(cols["course"], "")).strip(),
                "match": int(to_num(row.get(cols["match"], ""))),
                "match_id": str(row.get(cols["match_id"], "")).strip(),
                "player": str(row.get(cols["player"], "")).strip(),
                "team": str(row.get(cols["team"], "")).strip(),
                "strokes": str(row.get(cols["strokes"], "")).strip(),
                "opponent": str(row.get(cols["opponent"], "")).strip(),
                "result": str(row.get(cols["result"], "")).strip(),
                "points": to_num(row.get(cols["points"], "")),
                "w": int(to_num(row.get(cols["w"], ""))),
                "l": int(to_num(row.get(cols["l"], ""))),
                "h": int(to_num(row.get(cols["h"], ""))),
                "ptsdiff": to_num(row.get(cols["ptsdiff"], "")),
            }
        )
    return rows


def normalize_player_results(df: pd.DataFrame) -> list[dict]:
    cols = {
        "player": pick_col(df, "Player", "Name"),
        "year": pick_col(df, "Year", "YEAR", "year"),
        "trip": pick_col(df, "Trip", "TRIP", "trip"),
        "team": pick_col(df, "Team", "TEAM", "team"),
        "wins": pick_col(df, "NSRC Wins", "Wins", "Win"),
        "losses": pick_col(df, "NSRC Losses", "Losses", "Loss"),
    }

    rows = []
    for _, row in df.iterrows():
        player = str(row.get(cols["player"], "")).strip()
        if not player:
            continue

        year_val = str(row.get(cols["year"], "")).strip()
        year = int(to_num(year_val)) if year_val else 0
        rows.append(
            {
                "player": player,
                "year": year,
                "trip": str(row.get(cols["trip"], "")).strip(),
                "team": str(row.get(cols["team"], "")).strip(),
                "wins": int(to_num(row.get(cols["wins"], ""))),
                "losses": int(to_num(row.get(cols["losses"], ""))),
            }
        )
    return rows


def normalize_team_results(df: pd.DataFrame) -> list[dict]:
    cols = {
        "year": pick_col(df, "Year"),
        "trip": pick_col(df, "Trip"),
        "location": pick_col(df, "Location"),
        "winning_team": pick_col(df, "Winning Team", "WinningTeam"),
        "cali_pts": pick_col(df, "Cali Points", "CaliPoints", "Cali"),
        "tex_pts": pick_col(df, "Tex-Mex Points", "Tex-Mex", "TexMexPoints", "TexMex"),
    }

    rows = []
    for _, row in df.iterrows():
        year = int(to_num(row.get(cols["year"], "")))
        if not year:
            continue
        rows.append(
            {
                "year": year,
                "trip": str(row.get(cols["trip"], "")).strip(),
                "location": str(row.get(cols["location"], "")).strip(),
                "winning_team": str(row.get(cols["winning_team"], "")).strip(),
                "cali_points": to_num(row.get(cols["cali_pts"], "")),
                "tex_points": to_num(row.get(cols["tex_pts"], "")),
            }
        )
    return rows


def build_player_aggregates(match_rows: list[dict]) -> list[dict]:
    by_player = {}
    for row in match_rows:
        player = row["player"]
        if not player:
            continue

        entry = by_player.setdefault(
            player,
            {
                "player": player,
                "matches": 0,
                "points": 0.0,
                "wins": 0,
                "losses": 0,
                "halves": 0,
                "npd": 0.0,
                "singles": {"matches": 0, "points": 0.0, "npd": 0.0},
                "fourball": {"matches": 0, "points": 0.0, "npd": 0.0},
            },
        )

        entry["matches"] += 1
        entry["points"] += row["points"]
        entry["wins"] += row["w"]
        entry["losses"] += row["l"]
        entry["halves"] += row["h"]

        is_fourball = row["format"].lower() == "fourball"
        weight = 0.5 if is_fourball else 1.0
        entry["npd"] += row["ptsdiff"] * weight

        bucket = entry["fourball"] if is_fourball else entry["singles"]
        bucket["matches"] += 1
        bucket["points"] += row["points"]
        bucket["npd"] += row["ptsdiff"] * weight

    out = []
    for entry in by_player.values():
        matches = entry["matches"]
        entry["pt_pctg"] = round(entry["points"] / matches, 4) if matches else 0.0
        out.append(entry)

    out.sort(key=lambda x: x["points"], reverse=True)
    return out


def build_h2h_matrix(match_rows: list[dict]) -> dict:
    by_match = {}
    for row in match_rows:
        match_id = row["match_id"]
        if not match_id:
            continue
        by_match.setdefault(match_id, []).append(row)

    h2h = {}
    for match_id, rows in by_match.items():
        if len(rows) < 2:
            continue

        format_val = rows[0]["format"].strip().lower()
        weight = 0.5 if format_val == "fourball" else 1.0

        team_map = {}
        for row in rows:
            if not row["team"] or not row["player"]:
                continue
            team_map.setdefault(row["team"], []).append(row)

        if len(team_map) != 2:
            continue

        teams = list(team_map.values())
        team_a = teams[0]
        team_b = teams[1]

        for a in team_a:
            for b in team_b:
                a_val = a["points"] * weight
                b_val = b["points"] * weight
                h2h.setdefault(a["player"], {}).setdefault(b["player"], 0.0)
                h2h.setdefault(b["player"], {}).setdefault(a["player"], 0.0)
                h2h[a["player"]][b["player"]] += a_val - b_val
                h2h[b["player"]][a["player"]] += b_val - a_val

    return h2h


def main() -> None:
    parser = argparse.ArgumentParser(description="Build nsrc_vault.json from CSV sources.")
    parser.add_argument("--out", default="data/nsrc_vault.json", help="Output path")
    args = parser.parse_args()

    match_log_df = fetch_csv(CSV_URLS["master_match_log"])
    player_results_df = fetch_csv(CSV_URLS["master_player_results"])
    team_results_df = fetch_csv(CSV_URLS["master_team_results"])

    match_rows = normalize_match_log(match_log_df)
    player_results = normalize_player_results(player_results_df)
    team_results = normalize_team_results(team_results_df)

    vault = {
        "meta": {
            "generated_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
            "sources": CSV_URLS,
        },
        "match_log": match_rows,
        "player_results": player_results,
        "team_results": team_results,
        "player_aggregates": build_player_aggregates(match_rows),
        "h2h_matrix": build_h2h_matrix(match_rows),
    }

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(vault, separators=(",", ":")), encoding="utf-8")

    print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()
