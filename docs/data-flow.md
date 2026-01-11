Data Flow & Calculations

## Overview
All data is fetched directly in the browser from published CSV URLs. The app computes aggregates on the client so the UI reflects live spreadsheet changes on refresh.

## Sources
CSV URLs live in `src/data/csvSources.ts`:
- Master Match Log
- Master Player Results
- Master Team Results

## Data Loading
`src/hooks/useNsrcData.ts`:
- Fetches the three CSVs with `cache: "no-store"`
- Parses CSV via PapaParse (`src/utils/csv.ts`)
- Normalizes rows into typed data

## Core Normalizations
- `normalizeMatchLog`: creates a row per player per match
- `normalizePlayerResults`: handles totals + yearly rows
- `normalizeTeamResults`: yearly trip totals

## Calculations
### Team totals and Scoreboard
- Singles points are summed directly
- Fourball points are divided by 2 to represent team totals
- Round totals are grouped by `round + format`

### Player Aggregates
Computed from match log rows:
- Total matches, points, W/L/H
- Pts% = points / matches
- Net Point Differential (NPD)
- Singles vs Fourball splits

### Head-to-Head Matrix
Computed from match log rows:
- Groups by match_id
- Fourball is weighted at 0.5 per player
- NPD is accumulated per player vs opponent

## Refresh Behavior
The data model is rebuilt at page load. Refreshing the page pulls the latest CSVs for near real-time tournament updates.
