Voice Engine

This folder handles audio playback for ElevenLabs speech.

Why this folder exists
- Keeps audio processing separate from the UI.
- Ensures every voice playback sounds consistent.

What’s inside
- `engine.ts`: Builds the audio processing chain and plays decoded mp3 buffers.

If you are not a coder
- The app receives an mp3 from ElevenLabs.
- This engine plays it and makes it sound more “broadcast‑like.”

Setup
- See the root `README.md` for full setup and deployment steps.
