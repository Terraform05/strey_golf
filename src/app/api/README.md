API Routes (Server Endpoints)

This folder contains server‑side endpoints the app calls from the browser.

Why this folder exists
- Keeps secret API keys on the server.
- Lets the browser request AI and voice safely.

What’s inside
- `ai/`: Gemini‑powered text generation routes.
- `voice/`: ElevenLabs text‑to‑speech route.

If you are not a coder
- The browser never talks to Gemini/ElevenLabs directly.
- It calls these internal endpoints instead.

Setup
- See the root `README.md` for full setup and deployment steps.
