Refactor Summary

## Architecture Changes
- Replaced preprocessing pipeline with client-side CSV ingestion.
- Removed the vault API route and JSON build step.
- Added an in-browser data loader and aggregation layer.

## Data Flow Changes
- Live CSV fetch on page load with no-store caching.
- Fourball points are divided by 2 for team totals.
- Head-to-head matrix is derived from match-level rows.

## UI Changes
- Next.js App Router shell with safe-area support.
- Drawer navigation and consolidated view components.
- Added AI View with generator panels and read-aloud output.

## Files Removed
- `preprocess.py`
- `data/nsrc_vault.json`
- `src/app/api/vault/route.ts`
- `src/hooks/useVault.ts`
- `src/data/vault.ts`
