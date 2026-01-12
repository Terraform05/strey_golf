UI Components (Reusable Pieces)

This folder contains small, reusable parts of the interface. These pieces are used in many screens so the app stays consistent.

Why this folder exists
- Prevents duplicating the same buttons, dropdowns, and table styles.
- Keeps the look consistent across every page.

What’s inside
- `AutocompleteSelector.tsx`: A dropdown with search (for long lists like players).
- `DropdownSelector.tsx`: A standard dropdown (for short lists like years).
- `Selector.tsx`: The base shell that gives dropdowns their shared styling.
- `SelectChip.tsx`: A compact pill‑style selector.
- `StatPill.tsx`: A labeled stat pill (small callout numbers).
- `DataTable.tsx`: A shared table wrapper with consistent spacing/borders.
- `TwoLineText.tsx`: Displays text on two lines (first name / last name).

If you are not a coder
- These are “widgets” that get reused everywhere.
- Changing one here changes it across the app.

Setup
- See the root `README.md` for full setup and deployment steps.
