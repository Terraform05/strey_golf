Environment Variables

## Local Development
Create a `.env.local` file in the repo root:

```
GEMINI_API_KEY=your_gemini_key_here
ELEVENLABS_API_KEY=your_elevenlabs_key_here
```

Next.js loads `.env.local` automatically.

## Production (Vercel)
Set the same keys in Vercel:
Project Settings → Environment Variables → Add:
- `GEMINI_API_KEY`
- `ELEVENLABS_API_KEY`

## Notes
- Do not commit `.env.local` to Git.
- ElevenLabs voice id, name, and model are defined in code:
  `src/app/api/voice/elevenlabs/route.ts`.
