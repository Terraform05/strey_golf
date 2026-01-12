Hooks (Data and Voice Logic)

This folder contains small helper “engines” that fetch data or play audio. Hooks are reusable logic without UI.

Why this folder exists
- Keeps complex logic out of UI components.
- Makes data fetching and audio behavior consistent everywhere.

What’s inside
- `useNsrcData.tsx`: Downloads the live CSVs and calculates all stats.
- `useVoice.ts`: Calls ElevenLabs, caches audio, and plays it.

If you are not a coder
- Hooks are like behind‑the‑scenes helpers.
- The UI calls these helpers instead of doing the work itself.

Setup
- See the root `README.md` for full setup and deployment steps.
