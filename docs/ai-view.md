AI Recap

## Purpose
The AI Recap view provides a single “studio” for generating narrative outputs from the NSRC data. It is designed for iPhone Safari and includes read‑aloud playback via ElevenLabs.

## Modes
Two tone presets:
- SportsCenter: broadcast delivery
- NSSportsCenter (Locker Room): sarcastic locker‑room voice

## Sections
1) Year Recap
   - Generates a full tournament summary with round‑by‑round momentum.

2) Player Profile
   - Generates a scouting report for a selected player.

3) Pre‑Round Matchup
   - Generates a predictive preview before a round.

4) Q + A
   - Freeform question answered with stats and tone.

## Output Drawer
- Scrollable output panel for multiple results
- Icon‑only speak/stop toggle
- Clears output and resets cached audio

## LLM Integration
- Trip Summary, Player Profile, Matchup, and Q+A are generated via `src/app/api/ai/generate/route.ts`.
- Scouting reports (Player Bios) use `src/app/api/ai/scouting-report/route.ts`.
- Prompts live in `src/lib/llm/prompts.ts` and are tailored for the SportsCenter / Locker‑Room tones.

## Voice
- ElevenLabs TTS via `/api/voice/elevenlabs`.
- The client caches audio in memory per output to avoid repeat charges.
- If ElevenLabs rate limits the app, it falls back to device TTS for the rest of the session.
