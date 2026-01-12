AI API Routes (Gemini)

This folder contains the server routes that talk to Gemini.

Why this folder exists
- Keeps Gemini API keys on the server (not in the browser).
- Centralizes prompt building and responses.

What’s inside
- `generate/route.ts`: AI Recap outputs (trip recap, player profile, matchup, Q+A).
- `scouting-report/route.ts`: Player scouting report for Player Bios.

If you are not a coder
- These files are the “middleman” between the UI and Gemini.
- They build the prompt and return plain text back to the UI.

Setup
- Requires `GEMINI_API_KEY` in `.env.local` and Vercel.
- See the root `README.md` for full setup and deployment steps.
