Implementation Status

## Current Implementation
- Live CSV ingestion in browser with no preprocessing
- Core views wired to live data (Team Results, Player Results, Scoreboard, Player Match History, H2H, Player Bios, Current Scoreboard)
- AI View UI with mode toggle, generator sections, scrollable output, read-aloud
- Drawer navigation + iPhone safe-area layout
- Logo/Course maps gallery with thumbnail strip

## Remaining / Planned
- AI View: connect Generate buttons to an LLM endpoint (server or local)
- AI View: support streaming output updates
- AI View: add data-aware prompts and prefilled fields
- Optional: auto-refresh polling for live tournament updates
- Optional: caching/backoff when CSV endpoints are rate-limited
- Optional: offline fallback (cached last successful CSV payload)

## Known Gaps
- AI output is placeholder text only
- Player bios do not yet show generated scouting reports
