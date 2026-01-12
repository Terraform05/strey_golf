App Router (Next.js)

This folder contains the top‑level Next.js app files and server routes.

Why this folder exists
- Next.js requires a single place for global layout, pages, and API routes.

What’s inside
- `layout.tsx`: Global layout (fonts, metadata, safe‑area behavior).
- `page.tsx`: The main page that renders the app shell.
- `globals.css`: Global styles and design tokens.
- `favicon.ico`: App icon.
- `api/`: Server routes (Gemini + ElevenLabs).

If you are not a coder
- This is the “front door” of the app.
- The `api/` folder is how the app talks to Gemini and ElevenLabs.

Setup
- See the root `README.md` for full setup and deployment steps.
