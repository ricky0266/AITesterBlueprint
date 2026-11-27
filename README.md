# AITesterBlueprint

A collection of practical blueprints and examples for AI-assisted software testing.

## Chapter 1: LLM Basics

[LLM Fundamentals](./Chapter_01_LLM_Basics/LLM_Fundamentals.html) is a self-contained
learning resource introducing large language model concepts.

## Chapter 2: Prompt Engineering

Chapter 2 contains RICE-POT prompt examples, anti-hallucination rules, and two login
automation examples:

- [Playwright login prompt](./Chapter_02_Prompt_Engineering/RICE_POT/Play_REALPROMPT_RICE_POT.md)
- [Salesforce Selenium prompt](./Chapter_02_Prompt_Engineering/RICE_POT/REALPROMPT_RICE_POT.md)
- [Anti-hallucination rules](./Chapter_02_Prompt_Engineering/anti-hallucination.rules.md)
- [VWO login test cases — with anti-hallucination rules](./Chapter_02_Prompt_Engineering/RICE_POT/VWO_LOGIN_RICEPOT_TEST_CASES.md)
- [VWO login test cases — without anti-hallucination rules](./Chapter_02_Prompt_Engineering/RICE_POT/Template_RICE_POT/Template.RICEPPOT_without_antihalinuationrules.md)
- [PlaywrightFramework](./Chapter_02_Prompt_Engineering/RICE_POT/PlaywrightFramework/)
  is a TypeScript and Playwright Test framework for the observable Wingify/VWO login
  experience. It uses Page Object Model, environment-based credentials, axe accessibility
  checks, Allure reporting, and a PRD traceability matrix with explicit boundaries for
  requirements that need API, security, performance, infrastructure, or compliance testing.
- [SeleniumFramework](./Chapter_02_Prompt_Engineering/RICE_POT/SeleniumFramework/)
  contains a Java, Selenium, TestNG, and Allure Salesforce login example.
- [RICE-POT template](./Chapter_02_Prompt_Engineering/RICE_POT/Template_RICE_POT/Template.RICEPPOT.md)
  provides a reusable prompt structure.

The original planning notes are available in [AI tester Notes.docx](./AI%20tester%20Notes.docx).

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
