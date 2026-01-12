AI View

## Purpose
The AI View provides a single “studio” for generating narrative outputs from the NSRC data. It is designed for iPhone Safari and includes read-aloud playback via the ElevenLabs voice pipeline.

## Modes
Two tone presets:
- SportsCenter: broadcast delivery
- NSSportsCenter (Locker Room): sarcastic locker-room voice

## Sections
1) Year/Trip Recap
   - Generates a full tournament summary with round-by-round momentum.

2) Player Profile
   - Generates a scouting report for a selected player.

3) Pre-Round Matchup
   - Generates a predictive preview before a round.

4) Q + A
   - Freeform question answered with stats and tone.

## Output
- Scrollable output panel for multiple results
- Icon-only speak/stop toggle (muted vs speaking)
- Playback uses ElevenLabs TTS via the voice engine

## LLM Integration (Future)
Hook the Generate buttons to an API route or local LLM gateway. The UI is already structured to accept streamed output and render multiple entries.
