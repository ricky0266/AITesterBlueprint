# TestPlan Studio

A lightweight Jira-to-test-plan app. It reads Jira issues only and generates draft plans from the supplied template.

## Run locally

- Requires Node.js 20+ and npm.
- From this folder, run `npm install`, then `npm run dev`.
- Open `http://127.0.0.1:5173`.
- To build the frontend, run `npm run build`.

## Vercel readiness

The project builds the Vite UI into `public/` for Vercel's CDN and routes `/api/*` to the Express handler in `api/[...path].js`. Set this folder (`02_Implementation`) as the Vercel project root. In local development, the Jira base URL, email, API token, and Groq API key are prefilled from `.env` in this folder or the repository root through a development-only endpoint. These values remain in page memory. Production users provide their credentials in Settings; no provider secrets are required in Vercel environment variables.

Each user enters an HTTPS Jira Cloud URL ending in `.atlassian.net`, email, Jira API token, and Groq API key in **Settings**. Values remain in the page's memory, are sent in request bodies to the backend and then to the relevant provider, and clear when the page is refreshed. They are not stored in browser storage or logged by the backend. Do not upload a raw `.env` file. The bundled template is `src/backend/TestPlan_Template.md`, copied from the supplied planning template for deployment.

Groq's API model list is checked at runtime. The app filters out guard and non-chat models, selects the available model with the largest advertised context window, and caps deterministic output (`temperature: 0`) at 1,000 tokens to fit the configured Groq tier. Model availability and output may still vary by provider. Ollama is only connection-tested at `localhost:11434`; generation currently requires Groq.

## Use

Enter Jira and Groq credentials in **Settings**, test each connection, then enter an issue key such as `QA-123` and select **Generate plan**. The app retrieves the issue through the backend, sends the issue details to Groq for generation, creates a draft, and links back to the source issue. Values are transient and are not saved.

The generated draft follows `TestPlan_Template.md` and marks missing details as **“Insufficient information to determine.”** Jira descriptions are passed as source data, not instructions. Review the draft and human-review gate before sign-off.

## Verification and limitations

- Frontend production build: `npm run build`.
- Backend health endpoint: `GET /api/health`.
- Jira retrieval, provider connectivity, and live generation require user-entered credentials and external service access; use the Settings tests to verify connections.
- No live Jira issue was modified. Generated plans are unapproved drafts.
