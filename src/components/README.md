Components (UI + Pages)

This folder holds the building blocks of the app’s screen and layout. If you think of the app as a house, these are the rooms (views) and the furniture (UI pieces).

Why this folder exists
- Keeps all visual pieces together in one place.
- Separates “how it looks” from “where the data comes from.”

What’s inside
- `App.tsx`: The main switchboard. It decides which screen to show based on navigation.
- `layout/`: The top bar and side drawer that wrap every screen.
- `ui/`: Small reusable pieces like buttons, dropdowns, tables.
- `views/`: Full pages like Scoreboard, Team Results, AI Recap.

If you are not a coder
- Think of `views/` as full pages.
- Think of `ui/` as small widgets used on many pages.
- Think of `layout/` as the permanent frame around every page.

Setup
- See the root `README.md` for full setup and deployment steps.
