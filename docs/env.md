Environment Variables

## Local Development
Create a `.env.local` file in the repo root:

```
GEMINI_API_KEY=your_key_here
```

Next.js loads `.env.local` automatically.

## Production (Vercel)
Set `GEMINI_API_KEY` in Vercel:
Project Settings → Environment Variables → Add `GEMINI_API_KEY`

## Notes
- Do not commit `.env.local` or `gemini.env` to Git.
- The app reads `process.env.GEMINI_API_KEY` first.
