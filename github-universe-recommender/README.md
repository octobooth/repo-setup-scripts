# GitHub Universe Session Recommender

A [Mastra](https://mastra.ai) workflow that turns an attendee profile (interests, role, experience level, available time) into a personalized conference agenda.

Workflow `session-recommender`: **parse attendee profile → match sessions → build agenda**. An optional `recommendationAgent` writes a friendly summary when `OPENAI_API_KEY` is set.

The scoring/agenda logic is plain JS in `src/mastra/lib/matching.js`, with sample data in `data/sessions.json` (fictional sessions).

## Status

Scaffolded by hand; dependencies are **not installed** (npm access was not yet approved). Do not run the install steps below until booth staff have verified and approved the package route.

## Tests (no dependencies, runnable now)

```bash
cd github-universe-recommender
node --test tests/
```

## Install and run (after npm access is approved)

```bash
cd github-universe-recommender
npm install
export OPENAI_API_KEY=...   # optional: enables the agent summary
npm run recommend           # runs the workflow once with a sample profile
npm run dev                 # Mastra Studio at http://localhost:4111
```

Replace `data/sessions.json` with the real schedule when available. If the installed Mastra version's API differs (for example the model string or `createRun`), check the [Mastra docs](https://mastra.ai/docs/workflows/overview).
