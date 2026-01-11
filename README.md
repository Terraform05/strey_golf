NSRC is a Next.js app that visualizes NSRC match history and live tournament scores from Google Sheet CSVs. All data processing now happens in the browser so updates appear on refresh as the spreadsheet changes.

## Quick Start
```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Live Data Model (No Preprocessing)
- CSV sources live in `src/data/csvSources.ts`
- All processing runs in the browser via `src/hooks/useNsrcData.ts`
- Refreshing the page pulls the latest published CSVs

## Views
- Team Results
- Player Results
- Scoreboard
- Player Match History
- Head-to-Head Dominance
- Player Bios
- Logos and Course Maps
- Current Year Scoreboard
- AI View

## Docs
- Project overview: `docs/starting_docs.md`
- Data flow + calculations: `docs/data-flow.md`
- Code organization: `docs/structure.md`
- AI View UX + future LLM wiring: `docs/ai-view.md`
- Refactor log: `docs/changes.md`
- Implementation status: `docs/implementation-status.md`
- PWA install + refresh: `docs/pwa.md`
- Environment variables: `docs/env.md`

## iPhone Safari Notes
- The layout uses safe-area insets and a sticky top bar to feel native.
- Refresh the page to pull updated spreadsheet scores during the tournament.
