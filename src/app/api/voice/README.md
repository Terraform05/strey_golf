Voice API Route (ElevenLabs)

This folder contains the server route that generates speech audio.

Why this folder exists
- Keeps the ElevenLabs API key on the server.
- Returns a ready‑to‑play mp3 to the browser.

What’s inside
- `elevenlabs/route.ts`: Calls ElevenLabs and returns mp3 audio.

If you are not a coder
- The app sends text to this endpoint.
- The endpoint returns audio the app can play.

Setup
- Requires `ELEVENLABS_API_KEY` in `.env.local` and Vercel.
- See the root `README.md` for full setup and deployment steps.
