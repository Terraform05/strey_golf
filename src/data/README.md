Data (Live Sources + Types)

This folder contains the live CSV links and data type definitions.

Why this folder exists
- Keeps the data “source of truth” in one place.
- Makes it easy to swap Google Sheet URLs without digging through the UI.

What’s inside
- `csvSources.ts`: The three published Google Sheet CSV URLs.
- `nsrcData.ts`: Type definitions for the data once it’s loaded.
- `media.ts`: The list of logo and course map image filenames.
- `views.ts`: The ordered list of app views used in navigation.

If you are not a coder
- If you change the spreadsheet URLs, change them here.
- Image files must be placed in `public/img/` to match `media.ts`.

Setup
- See the root `README.md` for full setup and deployment steps.
