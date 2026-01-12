NSRC is a Next.js app that visualizes NSRC match history and live tournament scores from Google Sheet CSVs. All data processing happens in the browser so updates appear on refresh as the spreadsheet changes.

## What You Need (macOS Only)
- A Mac with internet access
- A GitHub account (to copy the repo and deploy)
- A Google account (for Gemini)
- An ElevenLabs account

## Step-by-Step Setup (macOS, Extremely Explicit)

### 1) Install Git (Required to copy the repo)
1. Open Spotlight (`Cmd + Space`) and type “Terminal”.
2. Open Terminal.
3. Run:
   - `git --version`
4. If you see a version number, Git is already installed. Skip to step 2.
5. If you see a prompt to install Command Line Tools, click “Install”.
6. Wait until the install finishes, then run:
   - `git --version` again.

### 2) Install Node.js (Required to run the app)
1. Open https://nodejs.org in Safari or Chrome.
2. Click the big “LTS” download button.
3. Open the downloaded `.pkg` installer.
4. Click Continue → Continue → Install (use defaults).
5. When it finishes, go back to Terminal and run:
   - `node -v`
   - `npm -v`
6. If you see version numbers, Node and npm are installed.

### 3) Copy (Clone) the Repository
1. Open the GitHub repo in your browser.
2. Click the green “Code” button.
3. Make sure “HTTPS” is selected.
4. Click the copy icon.
5. In Terminal, choose where to keep projects (example uses `~/code`):
   - `mkdir -p ~/code`
   - `cd ~/code`
6. Clone the repo (paste your copied URL):
   - `git clone [https://github.com/Terraform05/strey_golf.git](https://github.com/Terraform05/strey_golf.git)
7. Enter the project folder:
   - `cd strey_golf`

If you get “permission denied” or are asked for a password:
- GitHub now requires a Personal Access Token instead of a password.
- Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic).
- Generate a token with “repo” scope.
- Use that token as the password when prompted.

### 4) Install App Dependencies
In the project folder, run:
- `npm install`

If you see warnings about funding or deprecated packages, that is normal. You can ignore them.

### 5) Get a Gemini API Key
1. Open https://aistudio.google.com
2. Sign in with Google.
3. Click “Get API key”.
4. Create a new API key.
5. Copy the key (you will paste it into `.env.local`).

### 6) Get an ElevenLabs API Key
1. Open https://elevenlabs.io
2. Create an account and sign in.
3. Go to Profile → API Keys.
4. Create a new API key.
5. Copy the key (you will paste it into `.env.local`).

### 7) Create Your Local Env File
1. In Terminal, confirm you are in the project folder:
   - `pwd` should end with `/strey_golf`
2. Create the env file:
   - `touch .env.local`
3. Open it in a text editor:
   - `open -e .env.local`
4. Paste these lines (replace values with your keys):

```
GEMINI_API_KEY=your_gemini_key_here
ELEVENLABS_API_KEY=your_elevenlabs_key_here
```

Important:
- Do NOT add quotes.
- Do NOT add spaces.
- Do NOT commit `.env.local` to Git.



# MORE IMPORTANT THAN ANYTHING: DO NOT COMMIT YOUR API KEYS TO GIT EVER. IF YOU DO (EXPOSED), REVOKE THEM IMMEDIATELY!!! DO WHATEVER YOU HAVE TO KEEP THEM PRIVATE/SAFE.
## *why this is critical*
- If your API keys are exposed, others can use them and rack up charges on your account. I'm talking hundreds of thousands of dollars. People have bots that crawl through public repositories looking for API keys all the time, then use them for malicious purposes.
- Both Gemini and ElevenLabs have usage-based billing. If someone else uses your keys, you will be charged.
- Ensure you have rate limits and usage alerts set up on your accounts to avoid unexpected charges.
- If you accidentally commit your keys, delete the commit from Git history and revoke the keys immediately.
- Always use `.env.local` for local development keys and enusre .env.local is in your .gitignore file.
- **Always keep them secret!**




### 8) Run the App in Development Mode
1. In Terminal (inside the repo), run:
   - `npm run dev`
2. Wait for “Ready” and a URL (usually http://localhost:3000).
3. Open that URL in your browser.

If it says “port already in use”:
- Stop the old server with `Ctrl + C`
- Run `npm run dev` again

If it says “module not found”:
- Run `npm install` again

### 9) Build a Production Version (Important Before Deploy)
1. Stop the dev server (`Ctrl + C`).
2. Run:
   - `npm run build`
3. If you see “Compiled successfully”, you’re good.

If it fails:
- The terminal will show a file and line number.
- Fix the error and run `npm run build` again.

### 10) Test the Production Build Locally (Optional but Recommended)
1. Run:
   - `npm run start`
2. Open http://localhost:3000
3. If it works, stop the server with `Ctrl + C`.

## Deploy to Vercel (Free Hosting)

### 1) Push Your Code to GitHub
In Terminal (inside the repo), run:
- `git status`
- `git add -A`
- `git commit -m "Release"`
- `git push origin main`

If you are asked to authenticate, use your GitHub username and a Personal Access Token.

### 2) Create a Vercel Account
- Go to https://vercel.com
- Sign up with GitHub (recommended)
- Authorize Vercel to access your repos

### 3) Create a New Vercel Project
- Click “New Project”
- Choose your repo (strey_golf)
- Click “Import”

### 4) Add Environment Variables in Vercel
- Project Settings → Environment Variables
- Add:
  - `GEMINI_API_KEY`
  - `ELEVENLABS_API_KEY`
- Set them for Production and Preview

### 5) Deploy
- Click “Deploy”
- Wait for the build to finish
- Click the URL Vercel gives you

If the deploy fails:
- Check the build logs in Vercel
- Make sure the env vars are set correctly
- Re-run deploy after fixing

## Installing as an App (iPhone Safari)
1. Open the Vercel URL in Safari
2. Tap the Share icon
3. Tap “Add to Home Screen”
4. Launch from the Home Screen

## Data Updates During the Tournament
- The app reads Google Sheet CSVs on page load.
- Update the spreadsheet and refresh the app to pull new scores.
- CSV URLs live in `src/data/csvSources.ts`.

## Docs
- Project overview: `docs/starting_docs.md`
- Step-by-step setup: this README
- Data flow + calculations: `docs/data-flow.md`
- Code organization: `docs/structure.md`
- AI Recap UX + prompts: `docs/ai-view.md`
- Voice system (ElevenLabs): `docs/voice.md`
- Environment variables: `docs/env.md`
- PWA install + refresh: `docs/pwa.md`

## iPhone Safari Notes
- Safe-area padding for notch + home bar
- Sticky top bar + drawer navigation
- High-contrast dark UI for outdoor use
