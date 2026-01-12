LLM (Gemini)

This folder handles communication with Google’s Gemini model and stores prompt templates.

Why this folder exists
- Keeps all AI prompt text and API calls in one place.
- Makes it easy to update the AI’s tone or rules.

What’s inside
- `env.ts`: Reads the Gemini API key from environment variables.
- `gemini.ts`: The actual Gemini API call logic (with retries).
- `prompts.ts`: The text instructions sent to the AI.
- `schemas.ts`: JSON schema definitions (for structured outputs).

If you are not a coder
- Think of `prompts.ts` as the “script” the AI follows.
- Think of `gemini.ts` as the “phone call” to Gemini.

Setup
- See the root `README.md` for full setup and deployment steps.
