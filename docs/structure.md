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

## UI Utilities
- `src/components/ui/SelectChip.tsx` for pill-style selects
- `src/utils/stats.ts` for sorting/formatting helpers

## Voice
- `src/app/api/voice/elevenlabs/route.ts` ElevenLabs TTS proxy
- `src/lib/voice/engine.ts` audio graph + playback
- `src/hooks/useVoice.ts` hook for AI Recap playback

## Media
- Logo and course map file lists: `src/data/media.ts`
- Images should live in `public/img/`
