ElevenLabs Voice (AI Recap)

## Summary
The AI Recap page uses ElevenLabs TTS so playback is immediate and does not require a client-side model download. Audio is generated server-side and played in the browser through a small Web Audio processing chain. If ElevenLabs rate limits the app (HTTP 429), it falls back to the device’s default voice for the rest of the session.

## Environment Variables
Set this in `.env.local` (and in Vercel when deploying):
- `ELEVENLABS_API_KEY` (required)

Voice id, name, and model are defined in code (`src/app/api/voice/elevenlabs/route.ts`).

## Request Flow
1) AI Recap output is generated in the UI.
2) The voice button calls `/api/voice/elevenlabs` with the plain-text output.
3) The API route requests an mp3 from ElevenLabs.
4) The client decodes the mp3 and plays it through the Web Audio chain.

## Audio Processing Chain
We keep the "broadcast" EQ/compression:
- High‑Pass filter @ 100Hz
- Peaking filter @ 120Hz, +5dB
- Dynamics compressor for consistent loudness

Ambient crowd audio exists but is disabled by default.

## Files
- `src/app/api/voice/elevenlabs/route.ts` (server proxy to ElevenLabs)
- `src/lib/voice/engine.ts` (audio graph + playback)
- `src/hooks/useVoice.ts` (UI hook, fetches audio and toggles playback)
