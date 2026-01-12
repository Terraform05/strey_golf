Implementation Status

## Current Implementation
- Live CSV ingestion in browser with no preprocessing
- Core views wired to live data (Team Results, Player Results, Scoreboard, Player Match History, H2H, Player Bios, Current Scoreboard)
- AI Recap: generator panels wired to Gemini API routes
- Player Bios: scouting report generation wired to Gemini
- ElevenLabs TTS playback with in‑memory caching and device fallback on rate limit
- Drawer navigation + iPhone safe‑area layout
- Logo/Course maps gallery with thumbnail strip

## Remaining / Planned
- Optional: streaming LLM output updates
- Optional: streaming ElevenLabs playback
- Optional: auto-refresh polling for live tournament updates
- Optional: caching/backoff when CSV endpoints are rate‑limited
- Optional: offline fallback (cached last successful CSV payload)

## Known Gaps
- None required for launch; all core views are wired to live data
