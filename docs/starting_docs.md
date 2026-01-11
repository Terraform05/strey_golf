This is a sophisticated plan. You've already built the "logic engine" for the NSRC Analytics & Broadcaster Engine, but your current app.js is a monolithic 1,300+ line file that will eventually become unmaintainable.

To move to a Next.js + Tailwind CSS architecture while keeping your "Mac-first preprocessing" philosophy, you need a prompt that tells the AI to stop thinking about a single HTML file and start thinking about a modular, data-driven application.

Copy and paste the following prompt into your AI coding tool (Codex, Claude, etc.) to initiate the "V2" build.

The "NSRC Engine V2" Architecture Prompt
Role: You are a Senior Frontend Engineer and Data Architect specializing in Next.js, Tailwind CSS, and Performance Optimization for iOS PWAs.

Project Goal: Refactor the existing "NSRC Master History" project from a monolithic index.html/app.js into a modern, modular Next.js 14+ (App Router) solution optimized for iPhone (PWA).

Core Philosophy: 1. Mac-side Preprocessing: We do NOT do heavy math on the client. We assume a Python script on my Mac converts raw CSVs into a highly optimized, structured nsrc_vault.json at build time. 2. Modular Components: Break the massive app.js logic into reusable React components (e.g., <Scoreboard />, <PlayerProfile />, <H2HMatrix />). 3. Tailwind for Design: Replace the custom CSS with a "Dark Mode" Tailwind design that feels like the ESPN or Action Network app. 4. Native iPhone Feel: Use PWA manifests and iOS-specific CSS (Safe Areas, touch-action) to ensure it feels like a native app once "Added to Home Screen."

Step 1: The Data Schema & Preprocessing Logic Based on the existing logic in app.js, define a TypeScript interface for the nsrc_vault.json.

Match_ID Logic: Points in Fourball must be divided by 2 to ensure team totals are accurate.

Aggregates: Pre-calculate career Pt_Pctg, NPD (Net Point Differential), and H2H "Debt" (e.g., Adam Moise vs. Grant Moise).

Narratives: Include a scoutingReport string for each player that is pre-generated (Sarcastic/Funny tone).

Step 2: Component Architecture Create a directory structure:

/data: Holds the nsrc_vault.json.

/components/ui: Shared UI elements (Pills, Cards, Drawer).

/components/views: The logic for the "Team Results," "Scoreboard," and "H2H Dominance" views.

/hooks: Custom hooks like useNSRCSpeech() to handle the built-in iOS Web Speech API (Samantha voice) for the "Broadcaster" mode.

Step 3: The "Broadcaster" (Speech) Implementation Implement the "Locker Room vs. Broadcast" mode.

Use the Web Speech API (free, on-device).

If "Broadcast Mode" is toggled on, tapping a player profile or a trip summary triggers the speechSynthesis to read the pre-written narrative with a specific pitch/rate for a "reporter" feel.

Step 4: Styling & PWA Setup

Implement Tailwind CSS using the colors: --bg: #070b14, --card: #0b1220, and accent blues/reds for Cali/Tex-Mex.

Configure the manifest.json and next.config.js for a standalone PWA experience.

Immediate Task: Start by generating the preprocess.py script. This script should take the three CSV URLs provided in the current app.js and output the optimized nsrc_vault.json. Then, provide the Next.js Folder Structure and the layout.tsx that incorporates the iOS Safe Area and the Bottom-Navigation drawer layout.

Why this prompt works for you:
Modularization: It forces the AI to break that 1,300-line file into 10–15 small, manageable files.

Static Generation: By emphasizing the "Mac-side Preprocessing," you ensure the iPhone app is just a fast "shell" that renders your data instantly.

Tailwind Transition: It gives the AI your exact color palette from your current styles.css so the brand stays consistent but the code is cleaner.

iOS Focus: It explicitly mentions env(safe-area-inset) and standalone mode, which are the two biggest factors in making a web app feel "native."

Next Step for You:
Would you like me to act as the AI and generate that Python Preprocessing Script right now to show you how it transforms your CSVs into the optimized JSON?

This is the definitive blueprint for the NSRC Analytics & Broadcaster Engine (V2).

This project is no longer just a spreadsheet viewer; it is a private sports media platform that transforms a decade of raw competitive data into a high-production-value, interactive experience optimized specifically for the iPhone.

1. Core Vision
To create a "Digital Commissioner" for the NSRC league that feels like a cross between the ESPN App and a locker-room roast. It provides instant historical context, predictive analytics, and automated voice-over summaries, all while running as a lightning-fast, offline-capable PWA.

2. The "Mac-First" Data Architecture
To minimize API costs and latency, the project shifts the "intelligence" to your local machine (MacBook).

The Preprocessor: A Python script that ingests the Google Sheet CSVs and performs "The Heavy Math":

Match_ID Logic: Automatically groups partners in Fourball and halves the point value to ensure accurate team totals.

The Debt Collector (H2H Matrix): Calculates the Net Point Differential (NPD) between every possible pair of players.

Narrative Generation: Uses a local LLM to write "Scouting Reports" (Sarcastic/Funny) and "Trip Summaries" (SportsCenter style) based on the stats.

The Output: A single, minified nsrc_vault.json that acts as the app's entire database.

3. The UX/UI: The "iPhone Native" Feel
The app is built with Next.js + Tailwind CSS to replace the legacy monolithic code with a modular, "App-like" interface.

iOS PWA Optimization: Uses viewport-fit=cover and safe-area insets to utilize the entire iPhone screen (around the Notch/Dynamic Island).

The Situational Toggle (Mute): A persistent header control to switch between:

Broadcast Mode: Audio-enabled. Tapping a player or trip plays the "Daniel" or "Samantha" reporter voice.

Locker Room Mode: Text-only, high-density data views for use on the course or in quiet settings.

Tailwind Design System: A high-contrast dark theme (bg: #070b14) with accent colors representing the team rivalries: Cali Blue vs. Tex-Mex Red.

4. Key Feature Pillars
A. The H2H Impact Matrix (The "Debt" Tracker)
Instead of just W-L records, the app tracks who "owns" whom.

Data Point: If Adam Moise is +4.0 NPD against Grant Moise, Adam is labeled the "Landlord" and Grant the "Tenant."

Visual: A "Tale of the Tape" screen for any two players, showing point siphoning over their entire NSRC careers.

B. The Scouting Report (Funny/Sarcastic Profiles)
Every player has a dedicated profile that categorizes them into archetypes:

Certified Wagon: High Pt%, high NPD, historically dominant.

Statistical Anchor: Low Pt%, "coattail rider" in Fourball, back-nine collapse specialist in Singles.

The "Daddy" vs. The "Patsy": Automatically identifies their biggest nemesis and the player they consistently bully.

C. The Broadcaster (Automated Summaries)
The engine uses the preprocessed narratives to "report" on results:

The Post-Round Recap: A 90-second audio summary of the day’s momentum swings.

The Vegas Desk: Predictive probabilities for upcoming matches based on historical aggregate data.

5. Technical Stack & Deployment
Language: Python (Preprocessing) + TypeScript/React (Frontend).

Framework: Next.js (Static Site Generation for instant iPhone loading).

Styling: Tailwind CSS (Mobile-first utility classes).

Voice: iOS Web Speech API (Free, high-quality, on-device text-to-speech).

Hosting: Vercel (Private URL) deployed as a PWA for "Add to Home Screen" installation.

6. The User Workflow
Input: You update the Google Sheet after a trip.

Generate: You run make update on your Mac. The Python script pulls data, does the math, calls the local LLM for the roast text, and saves the JSON.

Deploy: The Next.js build pushes the update to the web.

Consume: Every guy in the group opens the NSRC icon on their iPhone and hears the "SportsCenter" anchor tearing into the losing team.

This is the project: A high-tech, low-overhead, data-rich ecosystem that turns your golf history into a legendary digital archive.