# AI Tester Blueprint

A learning workspace covering large language models, prompt engineering, QA automation, and AI-agent workflows.

## Chapters

1. [LLM Basics](./Chapter_01_LLM_Basics/LLM_Fundamentals.html) — introductory LLM concepts.
2. [Prompt Engineering](./Chapter_02_Prompt_Engineering/) — prompting patterns, RICE-POT examples, anti-hallucination guidance, and a Playwright framework.
3. [Prompt Engineering for QA](./Chapter_03_Prompt_Engineering_QA/) — CLEAR, CRISP, and STAR methods, reusable QA templates, and sample test artifacts.
4. [AI Agents Basics](./Chapter_04_AI_Agents_Basics/) — Vibe Coding materials and a Jira test-plan generator.
5. [AI Agents with n8n](./Chapter_05_AIAgents_n8n/) — Jira AI-agent workflow material.

## Run the Chapter 4 app

See the [implementation README](./Chapter_04_AI_Agents_Basics/VIBE_CODING/02_Implementation/README.md). From that folder:

```powershell
npm install
npm run dev
```

The app's frontend and Express API run locally. It is structured for Vercel's Express runtime, but this repository has not been deployed.

## Credentials and safety

The Chapter 4 app asks each user for Jira Cloud and Groq credentials in Settings. It keeps values in page memory for the session, clears them on refresh, and does not store them in browser storage. Never commit API tokens, `.env` files, or other credentials.