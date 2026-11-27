# AITesterBlueprint

A collection of practical blueprints and examples for AI-assisted software testing.

## Chapter 2: Prompt Engineering

The [PlaywrightFramework](./Chapter_02_Prompt_Engineering/RICE_POT/PlaywrightFramework/)
is a TypeScript and Playwright Test framework for the observable Wingify/VWO login
experience. It uses Page Object Model, environment-based credentials, axe accessibility
checks, Allure reporting, and a PRD traceability matrix with explicit boundaries for
requirements that need API, security, performance, infrastructure, or compliance testing.

### Run the Playwright framework

From `Chapter_02_Prompt_Engineering/RICE_POT/PlaywrightFramework`:

```powershell
npm install
npx playwright install chromium firefox webkit
Copy-Item .env.example .env
npm run test:headed
```

Set `VWO_USERNAME` and `VWO_PASSWORD` in `.env` only when approved test credentials are
available. The valid-login test is skipped when they are not set. Never commit `.env` or
production credentials.

To generate and open the Allure report after a run:

```powershell
npm run test:report
npm run report:open
```

See the framework [README](./Chapter_02_Prompt_Engineering/RICE_POT/PlaywrightFramework/README.md)
for setup details and the [PRD traceability matrix](./Chapter_02_Prompt_Engineering/RICE_POT/PlaywrightFramework/docs/PRD_TRACEABILITY.md)
for coverage and testing limitations.
