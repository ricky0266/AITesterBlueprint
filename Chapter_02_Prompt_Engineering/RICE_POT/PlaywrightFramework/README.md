# VWO Playwright Framework

Playwright + TypeScript UI automation starter for the VWO login page at `https://app.wingify.com/#/login`. The framework follows Page Object Model, uses Playwright Test, attaches Allure metadata, and includes a scoped axe accessibility check.

## Requirements

- Node.js and npm
- Java runtime for the Allure command-line report generator
- Playwright browser binaries for the projects you run

## Setup

```powershell
npm install
npx playwright install chromium firefox webkit
Copy-Item .env.example .env
```

Set approved test credentials in `.env` only when available:

```text
VWO_USERNAME=your-test-account-email
VWO_PASSWORD=your-test-account-password
```

`.env` is ignored by Git. Never put real or production credentials in source control.

## Run tests

```powershell
npm test
npm run test:headed
```

`test:headed` runs the Chromium project in a visible browser. The full suite includes Chromium, Firefox, WebKit, and mobile Chromium. Valid-login coverage is skipped unless both test credential variables are set.

## Allure report

After a test run:

```powershell
npm run test:report
npm run report:open
```

The generated report is written to `allure-report/`; raw test results are in `allure-results/`. Both are ignored by Git.

## Project layout

```text
pages/LoginPage.ts
fixtures/testFixtures.ts
tests/login.spec.ts
docs/PRD_TRACEABILITY.md
anti-hallucination.rules.md
playwright.config.ts
```

The traceability document records the source evidence, automated coverage, and explicit boundaries for requirements that need other testing methods.
