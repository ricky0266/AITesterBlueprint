# VWO login PRD traceability

## Evidence boundary

The provided RICE-POT prompt is the available requirements source. It lists broad PRD requirement areas but does not include a separate VWO PRD document. The observed login UI was inspected at `https://app.wingify.com/#/login` on 2026-11-27. Assertions below are limited to that prompt and directly observed UI. Do not treat this matrix as proof of backend or compliance behavior.

## Requirement mapping

| PRD requirement / observed behavior | Test case | Automation status | Testing method / boundary |
|---|---|---|---|
| Login page URL, title, email/password fields, Sign in, recovery, identity-provider controls, and free-trial link | TC_LOGIN_001 | Automated | UI visibility and page identity, based on the observed page |
| Initial email focus | TC_LOGIN_002 | Automated | Browser focus assertion; behavior can vary with application changes |
| Password masking and visibility control | TC_LOGIN_003 | Automated | UI input type before and after the observed toggle |
| Remember me selection and clickable label | TC_LOGIN_004 | Automated | Label interaction and associated observed checkbox state; persistence is not claimed |
| Forgot-password route and return navigation | TC_LOGIN_005 | Automated | UI navigation only; email delivery and reset completion are not tested |
| Authentication feedback | TC_LOGIN_006 | Automated | Asserts the exact message observed after one empty submission; no repeated invalid attempts |
| Mobile login-form usability | TC_LOGIN_007 | Partially Automated | Visible controls and viewport bounds at a 390px viewport; not a full responsive-device certification |
| Login-form accessibility | TC_LOGIN_008 | Partially Automated | axe WCAG A/AA tagged checks on the login form only; not complete WCAG 2.1 AA conformance |
| Valid authentication and authenticated landing-page transition | TC_LOGIN_009 | Partially Automated | Environment-gated; requires approved `VWO_USERNAME` and `VWO_PASSWORD`; no credentials were provided |
| Google, SSO, and Passkey authentication | TC_LOGIN_001 | Partially Automated | Presence only; external identity-provider flows require a configured test environment |
| Password recovery email delivery | — | Not covered | Requires a controlled test mailbox or email-testing integration |
| Input-format, password-strength, rate-limit, and multiple-failure behavior | — | Not covered | Not asserted absent a verified requirement/UI contract and safe test environment |
| 2FA and session persistence/logout | — | Not covered | Requires configured accounts and a controlled authentication environment |
| Under-2-second login-page performance target | — | Requires Performance Testing | Browser UI checks here do not establish an agreed timing method, repeatable benchmark, or production performance |
| HTTPS transport, credential protection, backend session security, encryption, rate limiting, OWASP, GDPR/CCPA | — | Requires Security / API / Infrastructure / Compliance Testing | Cannot be established by the current UI-only suite |
| Analytics events and authentication tracking | — | Requires Analytics / API / Network Validation | Event contract or approved observability mechanism was not provided |
| Dark mode and themes | — | PRD Requirement Not Observable on Current UI | No theme control observed in the login UI |
| Support/help controls | — | PRD Requirement Not Observable on Current UI | No login support control observed |
| Dashboard content after authentication | — | Requires Test Environment | No approved credentials or authenticated dashboard evidence was provided |

## Requirements for a broader test plan

Provide the VWO PRD, approved test credentials, a designated test tenant, test mailbox access, and any documented 2FA/SSO/analytics contracts before adding assertions for those behaviors.
