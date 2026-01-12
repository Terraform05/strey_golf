ElevenLabs Voice (AI Recap)

## Summary
The AI Recap page uses ElevenLabs TTS so playback is immediate and does not require a client-side model download. Audio is generated server-side and played in the browser through a Web Audio processing chain. If ElevenLabs rate limits the app (HTTP 429), it falls back to the device’s default voice for the rest of the session.

## Configuration
Only the API key is stored in `.env.local`:
- `ELEVENLABS_API_KEY`

Voice id, voice name, and model are defined in code:
- `src/app/api/voice/elevenlabs/route.ts`

## Request Flow
1) AI Recap output is generated in the UI.
2) The voice button calls `/api/voice/elevenlabs` with plain text.
3) The API route requests an mp3 from ElevenLabs.
4) The client decodes the mp3 and plays it through the Web Audio chain.

## Audio Processing Chain
- High‑Pass filter @ 100Hz
- Peaking filter @ 120Hz, +5dB
- Dynamics compressor for consistent loudness

Ambient crowd audio exists but is disabled by default.

## Caching
The client keeps an in-memory cache of generated audio. If you play the same text again, it reuses the cached audio instead of spending more credits. The cache clears when the AI Recap “Clear” button is used.

## Files
- `src/app/api/voice/elevenlabs/route.ts` (server proxy to ElevenLabs)
- `src/lib/voice/engine.ts` (audio graph + playback)
- `src/hooks/useVoice.ts` (UI hook, fetches audio and toggles playback)
