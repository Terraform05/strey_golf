Views (Full Pages)

This folder contains the full screens of the app. Each file is a page the user can navigate to.

Why this folder exists
- Keeps each screen’s logic in one place.
- Makes it easy to add or update individual pages.

What’s inside
- `TeamResultsView.tsx`: Yearly team totals with expandable round/player details.
- `PlayerResultsView.tsx`: Career win/loss totals with yearly breakdowns.
- `ScoreboardView.tsx`: Round totals with match drilldown.
- `CurrentScoreboardView.tsx`: Scoreboard locked to the latest year.
- `PlayerMatchHistoryView.tsx`: Match history with format/year filters.
- `HeadToHeadView.tsx`: Singles‑only rivalry tracker.
- `PlayerBiosView.tsx`: Player profile + scouting report.
- `LogosMapsView.tsx`: Logo and course map gallery.
- `AiView.tsx`: AI Recap studio (LLM output + voice playback).

If you are not a coder
- Each file is a separate screen in the app.
- Data is already loaded elsewhere and passed in by hooks.

Setup
- See the root `README.md` for full setup and deployment steps.
