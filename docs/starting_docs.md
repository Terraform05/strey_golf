NSRC Analytics & Broadcaster Engine (V2)

## Purpose
NSRC is a mobile-first dashboard for NSRC history and live tournament scoring. The app is optimized for iPhone Safari and updates quickly when the published Google Sheet CSVs change.

## Key Shift (Important)
- No Mac-side preprocessing.
- All CSV ingestion and calculations are done in the browser on page load.
- Refreshing the app pulls the latest CSVs so other phones see near real-time updates.

## Tech Stack
- Next.js App Router
- React + TypeScript
- Tailwind CSS
- ElevenLabs TTS for “AI View” read-aloud output

## Live Data Sources
The app pulls from three published Google Sheet CSV URLs:
- Master Match Log
- Master Player Results
- Master Team Results

See `src/data/csvSources.ts` for the authoritative URLs.

## Views
- Team Results: yearly totals + expandable round/player details
- Player Results: career win/loss summary + yearly splits
- Scoreboard: round totals + match drilldown
- Player Match History: format + year filters, expandable stats
- Head-to-Head Dominance: singles-only rivalry tracker
- Player Bios: per-player career snapshot + nemesis/patsy
- Logos and Course Maps: swipeable image gallery
- Current Year Scoreboard: latest year locked
- AI View: SportsCenter/NSSportsCenter narrative UI

## iPhone Safari UX
- Safe-area padding (notch + home bar)
- Sticky top bar + drawer navigation
- High-contrast dark UI for outdoor use

## Related Docs
- Data flow and calculations: `docs/data-flow.md`
- Code organization: `docs/structure.md`
- AI View UX + LLM wiring: `docs/ai-view.md`
