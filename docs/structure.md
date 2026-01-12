Code Organization

## App Shell
- `src/app/layout.tsx` sets fonts, metadata, and safe-area behavior
- `src/components/layout/AppShell.tsx` renders the top bar + drawer navigation

## Views
Each view lives in `src/components/views/`:
- `TeamResultsView.tsx`
- `PlayerResultsView.tsx`
- `ScoreboardView.tsx`
- `PlayerMatchHistoryView.tsx`
- `HeadToHeadView.tsx`
- `PlayerBiosView.tsx`
- `LogosMapsView.tsx`
- `CurrentScoreboardView.tsx`
- `AiView.tsx`

View definitions live in `src/data/views.ts`.

## Data Layer
- CSV URLs: `src/data/csvSources.ts`
- Types: `src/data/nsrcData.ts`
- Loader + aggregates: `src/hooks/useNsrcData.ts`
- CSV parsing helpers: `src/utils/csv.ts`

## AI + LLM
- Gemini client: `src/lib/llm/gemini.ts`
- Prompt templates: `src/lib/llm/prompts.ts`
- API routes: `src/app/api/ai/*`

## Voice
- ElevenLabs proxy: `src/app/api/voice/elevenlabs/route.ts`
- Audio graph + playback: `src/lib/voice/engine.ts`
- UI hook: `src/hooks/useVoice.ts`

## UI Utilities
- `src/components/ui/*` shared UI components
- `src/utils/stats.ts` formatting helpers
- `src/utils/name.ts` player name splitting

## Media
- Logo and course map file lists: `src/data/media.ts`
- Images should live in `public/img/`
