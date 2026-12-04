# NEXUS CareerOS

A private, local-first career workspace for tracking opportunities and planning the next step. The app runs in the browser; it has no account, backend, telemetry, or configured AI provider.

## Run locally

```powershell
npm install
npm run dev
```

Open the localhost URL printed by Vite. The workspace is designed for desktop and mobile browsers.

## What works

- Dashboard metrics, opportunity pipeline, search, fit estimates, and follow-up reminders.
- Drag-and-drop status changes and an editable opportunity detail panel.
- Career Copilot answers a small set of career questions from local application records and shows its source records. It uses deterministic rules, not a language model.
- Plain-text resume storage and keyword mentions, self-guided interview practice with private notes, recruiter contacts, and a career journal.
- JSON backup and validated restore; sample-data reset.
- IndexedDB persistence, light/dark/system appearance, and a production service worker for caching the app shell.
- Keyboard shortcuts: `Ctrl/Cmd + K` opens the command palette; `/` focuses workspace search.

First launch seeds a small example workspace. Use **Settings & privacy → Restore sample data** to replace your current records with the examples.

## Data and privacy

Applications, resumes, interview notes, recruiters, and journal entries live in versioned IndexedDB object stores on this device. Theme preference is stored in local browser storage. Nothing is sent to a server or AI provider. Browser storage is device-specific and can be removed by the browser; export JSON backups regularly.

Resume import is limited to `.txt` files up to 2 MB. Keyword matches are not a measure of skill. Fit scores are user-entered estimates and should not be treated as an objective assessment.

## Data stores

The IndexedDB database `nexus-career-os` contains `applications`, `resumes`, `interviews`, `recruiters`, and `journal` stores. Each store uses a stable record ID and date/status indexes where applicable. Backups include a schema version and all five stores. Restore validates the file before replacing data in one IndexedDB transaction.

## Development

```powershell
npm run test
npm run lint
npm run build
npm run preview
```

## Deploy to Vercel

This is a static Vite app; `vercel.json` configures the production build and `dist` output. From this folder, authenticate with `npx vercel login`, then run `npx vercel` to create/link the Vercel project. Use `npx vercel --prod` for a production deployment. `.vercelignore` excludes local environment files and build artifacts.

The browser's IndexedDB is tied to the current origin. Data saved on localhost does not automatically transfer to the Vercel domain; export a JSON backup on localhost and restore it from Settings on the deployed site if needed.

## Current scope

This implementation focuses on a complete local-first career-management core. Remote model providers, semantic embeddings, PDF/DOCX extraction, email/calendar integrations, the extended agent registry, and advanced knowledge-graph or scenario experiences are not implemented. The Copilot is intentionally transparent about its deterministic behavior and does not transmit personal data.
