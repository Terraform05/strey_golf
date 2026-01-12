Environment Variables

## Local Development
Create a `.env.local` file in the repo root:

```
GEMINI_API_KEY=your_gemini_key_here
ELEVENLABS_API_KEY=your_elevenlabs_key_here
```

Next.js loads `.env.local` automatically.

## Production (Vercel)
Set the same keys in Vercel (step-by-step):
1) Go to https://vercel.com and open your project.
2) Click “Settings”.
3) Click “Environment Variables”.
4) Click “Add New”.
5) Add `GEMINI_API_KEY`:
   - Name: `GEMINI_API_KEY`
   - Value: paste your Gemini key
   - Environment: select Production and Preview
   - Click “Save”
6) Add `ELEVENLABS_API_KEY`:
   - Name: `ELEVENLABS_API_KEY`
   - Value: paste your ElevenLabs key
   - Environment: select Production and Preview
   - Click “Save”
7) Redeploy the project (Deployments → “Redeploy”).

## Notes
- Do not commit `.env.local` to Git.
- ElevenLabs voice id, name, and model are defined in code:
  `src/app/api/voice/elevenlabs/route.ts`.
