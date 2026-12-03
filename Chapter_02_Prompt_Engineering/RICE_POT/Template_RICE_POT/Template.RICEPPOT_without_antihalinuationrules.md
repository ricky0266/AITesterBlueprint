> **Superseded:** This earlier draft predates the strict anti-hallucination review. Use the current evidence-based test plan in [VWO_LOGIN_RICEPOT_TEST_CASES.md](../VWO_LOGIN_RICEPOT_TEST_CASES.md).

# VWO Login Application — RICEPOT Test Case Analysis (Superseded Draft)

## R — Role

QA analyst producing a traceable functional and non-functional test plan for the VWO login experience.

## I — Instructions

- Derive requirements from the attached `Product Requirements Document: VWO Login Dashboard.docx`.
- Inspect the live login UI and distinguish current observable behavior from PRD requirements that are not exposed in the UI.
- Provide positive, negative, boundary, functional, accessibility, responsive, security, performance, integration, and compliance scenarios.
- Use synthetic test data only. Do not invent credentials, limits, exact messages, recovery results, or authenticated dashboard contents.
- Mark cases requiring an approved account, test tenant, API/network access, load environment, or compliance/security evidence.

## C — Context and verified facts

- PRD source: `Product Requirements Document: VWO Login Dashboard.docx`.
- PRD identifies the application as VWO and names `app.vwo.com`; the inspected canonical page is `https://app.vwo.com/#/login`.
- The existing application also rendered on `https://app.wingify.com/#/login` during inspection. Use the PRD host (`app.vwo.com`) as the canonical test target unless the test owner supplies a different environment.
- Page title observed: `Login - Wingify`.
- Visible login UI: Email address, Password, Toggle password visibility, Forgot Password?, Remember me, Sign in, Sign in with Google, Sign in using SSO, Sign in with Passkey, Start a free trial, Privacy policy, and Terms.
- The email field received initial focus during inspection. The login form has `novalidate`; observed input elements had no required, minimum-length, or maximum-length constraints exposed in HTML.
- Forgot Password? navigated to `/#/forgot-password`, where an Email address field, Back button, and Reset Password button were visible. Back returned to `/#/login`.
- One empty submission displayed: `Your email, password, IP address or location did not match`.
- A visible Light/Dark theme switch, support control, 2FA prompt, and authenticated dashboard were not observed on the current login view. Absence from this view does not prove the feature is absent elsewhere or unavailable in another tenant.
- No approved credentials, reset mailbox, test tenant, API contract, performance environment, or compliance evidence was provided.

## E — Example of assertion traceability

**Test Case ID:** TC-UI-001  
**PRD:** Authentication System — Login Process (PRD Functional Requirements, “Authentication System”)  
**Scenario:** Open the canonical login page.  
**Expected Result:** The page renders the observed login form. The URL, page title, and expected controls are checked against the inspected UI; no behavior beyond that observation is assumed.

## P — Parameters and execution rules

- Priority: **P1** = critical access/security path; **P2** = important user journey/quality; **P3** = lower-risk/conditional enhancement.
- “Automatable” means the check can be executed in a controlled browser/test environment. It does not imply it has already been run or passed.
- Authentication, reset, SSO, 2FA, and rate-limit test attempts must use an approved non-production test tenant and accounts. Do not run repeated attempts against production.
- Exact email/password length limits, password complexity rules, rate thresholds, session timeout, loading behavior, and error copy are not stated in the PRD. Obtain an approved specification before making those values pass/fail criteria.
- Boundary values use the documented product limit when provided; if no limit is approved, record **Blocked — requirement clarification** rather than invent a number.
- Performance, security, WCAG, availability, and compliance cases need the stated specialist environment/evidence. A UI check alone cannot certify these properties.
- Synthetic data below is illustrative and must not be used as real credentials. Replace `<approved-test-account>` and `<approved-secret>` only through the controlled test-data process.

## O — Test cases

### Functional and positive scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-UI-001 | Open the canonical login page | Network available; browser clean session | 1. Navigate to `https://app.vwo.com/#/login`.<br>2. Wait for login controls to become visible. | Canonical URL from PRD | Login page is rendered at the canonical host. A browser-observed load failure is recorded, not hidden by arbitrary waits. | P1 |
| TC-UI-002 | Verify page identity and visible login controls | Login page loaded | Verify title and visibility of Email address, Password, Sign in, Forgot Password?, Remember me, Google, SSO, Passkey, and free-trial controls. | None | Title matches the observed `Login - Wingify`; the listed observed controls are visible and operable. | P1 |
| TC-UI-003 | Verify initial focus | Fresh page load | Load the login page and inspect keyboard focus without clicking another control. | None | Email address receives initial focus, consistent with the observed UI and PRD auto-focus requirement. | P2 |
| TC-UI-004 | Enter a valid-format email | Login page loaded | Enter a syntactically valid synthetic email; blur the field. | `qa.user@example.test` | Input is accepted. Any format feedback is consistent with the approved validation specification; no undocumented exact message is assumed. | P2 |
| TC-UI-005 | Enter a password and verify masking | Login page loaded | Enter a synthetic password and inspect the field type and displayed value. | `Synthetic-Only-Password-01!` | Password is accepted and masked; the literal password is not displayed while visibility is off. | P1 |
| TC-UI-006 | Toggle password visibility on and off | Login page loaded | Enter synthetic password; activate Toggle password visibility twice. | Synthetic password above | First activation reveals the entered value; second activation masks it again. The accessible control remains operable. | P2 |
| TC-UI-007 | Toggle Remember me by control and label | Login page loaded | Record initial state; activate the checkbox; activate its visible label; observe state after each action. | None | Each activation changes the associated checkbox state once. Persistence across sessions is not inferred by this case. | P2 |
| TC-UI-008 | Authenticate with approved valid credentials | Approved test tenant and valid credentials; account permitted to sign in | Enter approved email and password; submit once; wait for an observable result. | `<approved-test-account>`, `<approved-secret>` | Authentication succeeds and transitions to the authenticated VWO landing/dashboard described by the PRD. Verify only dashboard elements supplied by the test environment/specification. | P1 |
| TC-UI-009 | Confirm authenticated landing transition | TC-UI-008 succeeds | Verify resulting URL/route and a documented authenticated-only marker. | Approved test account | User is no longer on the unauthenticated login route and the documented authenticated landing state is visible. Exact dashboard content is unspecified by the PRD and must be supplied. | P1 |
| TC-UI-010 | Navigate to password recovery | Login page loaded | Activate Forgot Password? and observe route and controls. | None | Route becomes `https://app.vwo.com/#/forgot-password`; Email address, Back, and Reset Password controls are visible, as observed. | P1 |
| TC-UI-011 | Return from password recovery | Recovery view loaded | Activate Back. | None | Route returns to `https://app.vwo.com/#/login` and the login form is usable. | P2 |
| TC-UI-012 | Verify recovery request validation and feedback | Approved test tenant and controlled mailbox for delivery; recovery view loaded | Submit empty email; then submit a valid-format test mailbox once; record UI response and any approved test-mailbox result. | Empty; `qa.user@example.test` | Empty/invalid input is rejected or actionable feedback is shown according to the approved recovery contract. Valid request produces the documented confirmation; do not assume email delivery without mailbox evidence. | P1 |
| TC-UI-013 | Verify available identity-provider controls | Login page loaded; no provider credentials required for visibility check | Verify Google, SSO, and Passkey controls are visible, named, and enabled; activate only in an approved provider test environment. | None | Current observed controls are present. Full provider authentication must follow the configured test-provider contract; no real external credentials are used. | P2 |
| TC-UI-014 | Verify registration/free-trial path | Login page loaded | Activate Start a free trial; inspect destination and page availability. | None | Link reaches the observed Wingify free-trial destination. Registration completion is outside scope without a safe account-provisioning process. | P2 |
| TC-UI-015 | Verify VWO branding and login content | Login page loaded | Inspect logo, sign-in context, and primary form content at desktop viewport. | None | Observed Wingify branding and login purpose are presented without broken/missing primary content. Detailed brand tokens are not specified in the PRD. | P3 |
| TC-UI-016 | Verify password requirement/strength feedback where specified | Password creation/reset flow and approved password policy available | Open the applicable password creation/reset flow; enter values below, at, and above each documented requirement; inspect feedback. | Synthetic passwords created from the approved policy | Requirements and any strength indicator match the approved policy. No strength indicator was observed on the current login view; do not infer one there. | P2 |
| TC-UI-017 | Verify email validation on blur | Login page loaded; documented validation rules available | Enter a malformed address; move focus away; repeat with a valid-format address. | `qa@`; `qa.user@example.test` | Validation occurs on blur as specified; invalid value is identified and valid-format value is not incorrectly rejected. Exact feedback text must come from the product contract. | P2 |
| TC-UI-018 | Verify return to recent activity/context | Approved test account with documented prior activity and supported context-preservation flow | Perform an approved activity; sign out or allow the documented session to end; sign in again; inspect the expected context. | Approved test account and controlled prior activity | Recent activity/context is preserved only as specified by product requirements. PRD does not define which activity or how long it is retained; clarify before pass/fail. | P3 |

### Negative scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-NEG-001 | Submit both login fields empty | Login page loaded; controlled test tenant if submission contacts authentication service | Click Sign in once without entering data. | Empty email; empty password | Submission does not authenticate. Observed UI displayed `Your email, password, IP address or location did not match`; assert this copy only while it remains the agreed product contract. | P1 |
| TC-NEG-002 | Submit empty email with a non-empty password | Approved test tenant | Enter synthetic password; submit once. | Empty email; `Synthetic-Only-Password-01!` | No authenticated session is created; clear actionable validation/authentication feedback is shown. Exact copy is not specified. | P1 |
| TC-NEG-003 | Submit valid-format email with empty password | Approved test tenant | Enter test email; leave password empty; submit once. | `qa.user@example.test`; empty password | No authenticated session is created; missing-password behavior follows the approved validation contract. | P1 |
| TC-NEG-004 | Submit malformed email format | Login page loaded; use a single controlled test request if server submission occurs | Try malformed values and blur/submit one at a time; record client-side or server-side validation. | `qa.user`, `qa@`, `@example.test`, `qa user@example.test` | Malformed email is rejected or authentication fails safely with clear feedback. The PRD does not define exact message or whether validation is client-side. | P1 |
| TC-NEG-005 | Submit unknown account with a plausible password | Approved non-production test tenant | Submit one synthetic unknown account attempt. | `unknown.qa@example.test`; synthetic password | Authentication fails; no dashboard/session is established; user receives the documented actionable message without exposing sensitive account details beyond approved policy. | P1 |
| TC-NEG-006 | Submit known test email with wrong password | Approved test tenant and designated account; lockout policy understood | Submit one wrong-password attempt. | `<approved-test-account>`; `Wrong-Synthetic-Password-01!` | Authentication fails, no authenticated state is created, and feedback follows the approved security policy. Do not assert exact wording absent a contract. | P1 |
| TC-NEG-007 | Submit invalid email and invalid password together | Approved non-production tenant | Submit one synthetic invalid pair. | `invalid.qa@example.test`; `Wrong-Synthetic-Password-01!` | Authentication fails with appropriate feedback; no session is created; response does not reveal account existence contrary to approved security policy. | P1 |
| TC-NEG-008 | Submit whitespace-only values and leading/trailing whitespace | Login page loaded; controlled tenant for server submissions | Test whitespace-only email/password and, separately, surrounding whitespace on a synthetic email. | `"   "`; `" qa.user@example.test "` | Whitespace-only input cannot authenticate. Surrounding whitespace is handled consistently with an approved normalization rule; no silent credential alteration is assumed. | P2 |
| TC-NEG-009 | Submit invalid email to recovery flow | Recovery page loaded | Enter malformed address and activate Reset Password once. | `qa@` | Invalid address is rejected or receives the documented safe recovery feedback; no reset is claimed as sent without mailbox evidence. | P2 |

### Boundary and input robustness scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-BND-001 | Email length at documented boundaries | Approved email maximum/format specification available | Test valid email at minimum supported length and at maximum−1, maximum, and maximum+1; blur/submit as allowed. | Synthetic addresses; sizes from approved spec | Inputs at supported boundaries behave per spec; over-limit input is rejected or bounded without truncation-based authentication. If limits are not documented, block and obtain the limit. | P2 |
| TC-BND-002 | Password length at documented boundaries | Approved password policy and test account available | Test minimum−1, minimum, maximum, maximum+1 password lengths using controlled accounts or a safe validation fixture. | Synthetic values generated to the approved lengths | Password validation follows documented limits; no guessed length threshold is used. If policy is absent, mark blocked. | P1 |
| TC-BND-003 | Oversized input handling | Approved safe test environment; input size limit/DoS policy defined | Paste an input larger than documented maximum into each field; observe UI responsiveness and validation without sending extreme payloads to production. | Limit+1 synthetic characters | UI remains responsive, input handling follows the documented cap, and no client crash or unintended authentication occurs. Exact size requires specification. | P2 |
| TC-BND-004 | Unicode and internationalized email/password input | Product-supported character policy available | Enter representative internationalized address and password characters; validate/submit only in test tenant. | `qa+intl@example.test`; synthetic Unicode password | Inputs are accepted or rejected consistently with documented character support; characters are not silently corrupted. PRD gives no complete Unicode policy. | P2 |
| TC-BND-005 | Rapid repeated Sign in activation | Approved test tenant; duplicate-submission safeguards defined | Enter one controlled test pair; activate Sign in rapidly twice while request is pending; observe button, network request count, and resulting state. | One approved test pair | Duplicate submission is prevented or safely idempotent; one coherent final authentication result appears. Do not use repeated invalid attempts against production. | P1 |
| TC-BND-006 | Login response under interrupted/slow network | Network shaping capability and test tenant available | Simulate offline/slow response; submit once; restore network and observe controls/recovery. | Approved test account; offline/latency profile documented by test plan | Loading/error state is understandable, controls do not remain permanently stuck, and retry behavior follows product specification. PRD does not define timeout/retry values. | P2 |

### Accessibility scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-ACC-001 | Complete keyboard-only login-page navigation | Login page loaded; keyboard available | Use Tab/Shift+Tab and Enter/Space through all visible controls; never use pointer. | None | Focus reaches every interactive control in a logical order; actions can be activated by keyboard; focus remains visible. Verify focus indicator against WCAG 2.1 AA criteria. | P1 |
| TC-ACC-002 | Form label association and label activation | Login page loaded | Inspect accessible names/label associations; activate email, password, and Remember me labels; check corresponding input focus/state. | None | Each field/control has a programmatically associated, meaningful label and label activation targets the correct control. The observed Remember me label was associated with its checkbox. | P1 |
| TC-ACC-003 | Screen-reader names and state announcements | Screen reader/browser supported | Inspect accessible tree and test with supported screen readers; verify field names, password-visibility action, checkbox state, errors, and status announcements. | None | Controls and dynamic feedback expose meaningful names/roles/states. Exact ARIA implementation is not prescribed by the PRD. | P1 |
| TC-ACC-004 | Automated accessibility scan plus manual WCAG review | Stable login UI; axe or equivalent available | Run WCAG 2.1 A/AA tagged scanner against login and recovery forms; manually review keyboard, focus, contrast, zoom, and screen-reader behavior. | None | No unresolved automated violations in scoped scan and no manual blockers against WCAG 2.1 AA. Automated tools alone do not prove full conformance. | P1 |
| TC-ACC-005 | High-contrast/forced-colors usability | OS/browser forced-colors or high-contrast mode available | Enable OS high-contrast/forced-colors setting; inspect text, fields, focus ring, errors, and controls on login/recovery. | High-contrast system setting | Essential information and controls remain distinguishable and operable. PRD mentions high-contrast accessibility; no in-page high-contrast control was observed. | P2 |

### Responsive and visual scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-RESP-001 | Responsive layout at desktop, tablet, and mobile | Browser/device emulation available | Check at agreed desktop, tablet, and mobile viewport sizes; inspect form, links, scrolling, clipping, and horizontal overflow. | Suggested viewports: 1440×900, 768×1024, 390×844; product breakpoints remain unspecified | Login controls remain visible, usable, and not clipped; layout adapts to viewport. Record actual dimensions and browsers. | P1 |
| TC-RESP-002 | Touch usability and zoom/reflow | Touch emulation and browser zoom available | Use touch targets at mobile size; zoom to 200% and reflow at narrow width; complete navigation without horizontal scrolling where WCAG requires reflow. | 390px viewport; 200% zoom | Inputs/buttons remain operable and content remains readable without unintended clipping. Touch target size criterion should follow approved accessibility standard. | P2 |
| TC-RESP-003 | Portrait/landscape orientation change | Mobile device emulation available | Load login form in portrait; rotate to landscape and back; use fields and submit. | Mobile emulation | Layout reflows without losing entered text, focus, or control access. | P2 |
| TC-RESP-004 | Light and dark theme behavior | A supported theme selector or product theme configuration is available | Verify default theme, switch to Light/Dark, and inspect text/control contrast and form usability in each. | Light and Dark modes | Both modes meet approved contrast and usability criteria. PRD mentions a theme announcement, but no theme toggle was observed on the inspected login screen; first confirm whether feature is available in this release. | P2 |

### Security and session scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-SEC-001 | HTTPS enforcement | Browser/network inspection available | Navigate using HTTP host and inspect final URL and redirects; inspect certificate/TLS using approved security tooling. | `http://app.vwo.com/#/login` | Authentication page and all authentication requests are served over HTTPS; HTTP is redirected or refused. Verify TLS/certificate policy outside UI assertions. | P1 |
| TC-SEC-002 | Credentials are not exposed in URL, navigation history, or client-visible logs | Test tenant; browser/network inspection; synthetic credentials | Submit controlled test credentials; inspect URL, redirects, browser history, client logs, and approved network capture (protect capture data). | Synthetic test credentials | Password is not placed in URL/history or exposed in unintended client-visible logs; requests use approved protected transport. Backend handling requires security/API evidence. | P1 |
| TC-SEC-003 | Brute-force/rate-limit protection | Authorized security test window and dedicated test account; approved rate threshold | Execute a bounded, approved invalid-attempt sequence; monitor responses, lockout/challenge and audit evidence. | Synthetic invalid credentials; approved attempt/rate profile | Throttling/mitigation operates according to security policy without exposing account state or locking unrelated users. PRD gives no threshold; never probe production. | P1 |
| TC-SEC-004 | Secure session creation, cookie/token attributes, logout invalidation | Approved test account; browser devtools/API/security access; documented session policy | Authenticate; inspect cookie/token properties via approved tooling; logout; replay prior session only in test tenant. | Approved test account | Session is issued and handled per approved secure policy; secure attributes and logout invalidation are verified. UI automation alone cannot prove token security. | P1 |
| TC-SEC-005 | Configurable session timeout | Approved timeout configuration and test tenant | Authenticate; remain idle through configured timeout; attempt protected navigation; sign in again. | Configured timeout value from product owner | Session expires at the configured policy boundary and protected resources require re-authentication. PRD does not state timeout duration. | P1 |
| TC-SEC-006 | Remember me persistence and deselection | Approved test account and safe browser profile; persistence policy known | Sign in with Remember me off, then in separate runs with it on; close/reopen browser and inspect session behavior; logout and retest. | Approved account; remember state true/false | Session persistence matches documented policy; logout terminates access. PRD says persistent sessions but does not define duration/storage semantics. | P2 |
| TC-SEC-007 | Optional 2FA flow | Test account with 2FA enabled and approved recovery method | Sign in to trigger 2FA; test valid, invalid, missing, expired, and replayed factor according to configured contract. | Test-only factor codes from approved provider | 2FA is enforced when configured; invalid/expired factors fail safely; success completes authentication. Availability and factor policy are environment-dependent. | P1 |
| TC-SEC-008 | Resist session fixation and unauthorized session reuse | Authorized security-test environment, approved account, and session policy | Establish pre-authentication session; authenticate and compare session identifiers using approved tooling; logout/expire the session; attempt protected-route access using the old identifier. | Test-only browser/session | Session identifiers rotate or otherwise follow approved protections; logged-out/expired identifiers cannot access protected resources. Requires API/security validation, not UI-only evidence. | P1 |

### Performance, reliability, and scale scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-NFR-001 | Login page load-time target | Standard connection and representative browser/device defined; performance instrumentation enabled | Cold- and warm-load login page over repeated runs; record agreed navigation metric and percentile; separate app assets from third-party requests. | PRD target: page load under 2 seconds; connection profile to be agreed | Agreed page-load metric is under 2 seconds on the agreed standard connection. PRD does not define metric, sample size, cache state, or percentile; finalize those before pass/fail. | P1 |
| TC-NFR-002 | Asset optimization | Build/asset inspection access | Inspect production asset sizes, compression, minification, caching, and transfer totals using approved network tooling. | Deployed build | Images/assets are compressed and CSS/JavaScript minified as required by PRD. Exact budgets are not provided and must be agreed. | P2 |
| TC-NFR-003 | Availability / uptime objective | Monitoring/SLO data for agreed measurement window | Query service monitoring and incident records over the approved reporting window; calculate availability using the agreed SLO definition. | PRD target: 99.9% uptime | Measured availability meets 99.9% for the approved window and agreed exclusions. Cannot be established by a browser test or a single visit. | P1 |
| TC-NFR-004 | Concurrent authentication load | Authorized performance environment, load scripts, representative test accounts, and safety approval | Ramp to the specified thousands of simultaneous login attempts; measure latency, throughput, errors, saturation, and recovery. | PRD states thousands; exact concurrency and credential distribution need approval | Service meets agreed latency/error/resource thresholds at agreed concurrency without data leakage or instability. PRD supplies no precise load profile or thresholds. | P1 |
| TC-NFR-005 | Login success-rate KPI | Representative approved accounts, defined cohort/window, and analytics source | Calculate successful authentication attempts / eligible attempts over the agreed period; segment by valid credentials and exclude agreed causes. | PRD target: 95%+ successful authentication attempts | Rate meets 95%+ using the agreed denominator and period. KPI definition and baseline are currently unspecified. | P2 |
| TC-NFR-006 | Geographic performance and multi-region behavior | Approved regional test points and infrastructure telemetry | Load the login page and exercise approved authentication checks from agreed regions; inspect routing, latency, and regional failover evidence. | PRD calls for multi-region deployment; regions/latency SLOs need agreement | Regional behavior meets agreed latency/availability targets and deployment evidence confirms the required coverage. Requires infrastructure monitoring; a single browser run cannot establish this. | P2 |
| TC-NFR-007 | Login-experience user satisfaction KPI | Approved survey instrument, representative sample, and reporting window | Collect and calculate login-experience satisfaction results using the approved survey and sampling method. | PRD target: 90%+ satisfaction | Result meets 90%+ for the agreed cohort/window. PRD does not define survey question, sample, or calculation. | P3 |
| TC-NFR-008 | Login-related support-ticket reduction KPI | Baseline and post-release support data with agreed ticket taxonomy and comparable reporting windows | Compare login-related support-ticket volume before/after release; normalize for user/login volume if required by the agreed metric. | PRD target: 20% reduction | Login-related tickets decrease by 20% under the agreed comparison method. Requires support analytics and baseline; not a UI assertion. | P3 |
| TC-NFR-009 | Retention and trial-to-paid conversion outcomes | Analytics/business metrics, attribution model, defined cohorts, and reporting period | Compare retention and trial-to-paid conversion for login/onboarding cohorts against approved baseline/control. | PRD states improvement; numerical targets are not supplied | Results are reported against agreed baseline and attribution methodology; no numeric acceptance threshold is invented from the PRD. | P3 |

### Integration and user-journey scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-INT-001 | Successful transition to VWO core platform | Approved authenticated test account and documented dashboard marker | Complete valid login; verify destination and one or more documented dashboard markers; use browser back and refresh to check authenticated route. | Approved test account | User reaches the authenticated VWO dashboard and remains in the intended session state. Exact dashboard contents/session policy require product evidence. | P1 |
| TC-INT-002 | Login success/failure analytics tracking | Approved analytics test environment and documented event schema/collector | Perform one successful and one failed test login; inspect approved analytics stream; compare event name/properties to schema. | Test account; one synthetic failure | Required success/failure events are emitted with correct approved fields and no password or sensitive credential values. Event names/schema are not included in PRD. | P2 |
| TC-INT-003 | Login assistance/support integration | Support link/button or approved assistance integration available | Inspect login/recovery pages; activate support path if present; verify destination and accessibility. | None | Login assistance reaches the documented support channel. No support control was observed on the current login page; confirm expected availability before treating absence as failure. | P3 |
| TC-INT-004 | New-user free-trial journey | Public registration destination available; safe test signup process if continuing beyond navigation | Activate Start a free trial; verify destination and initial registration page; do not create an account unless test-account lifecycle is approved. | None | Registration entry point is clear and navigates to the observed free-trial URL; complete onboarding only against approved test process. | P2 |
| TC-INT-005 | Post-registration guided onboarding | Approved test-registration process and documented onboarding checkpoints | Create or use an approved test account; complete registration; verify the documented guided introduction and route into VWO. | Approved test account; test-only registration data | Post-registration onboarding follows the product-defined sequence. PRD mentions a guided introduction but gives no steps/content; obtain the expected flow before execution. | P3 |

### Compliance and future/enterprise capability scenarios

| Test Case ID | Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-COMP-001 | GDPR/CCPA and privacy-data handling review | Data-flow documentation, privacy notices, consent rules, and compliance owner available | Review captured login/recovery data, retention, access, deletion, and disclosures against approved GDPR/CCPA controls; validate with legal/compliance evidence. | Test-only account/data; approved data-flow evidence | Evidence supports applicable privacy controls. A UI-only test cannot certify GDPR/CCPA compliance; requirements and jurisdictional scope must be supplied. | P1 |
| TC-COMP-002 | OWASP and enterprise security/audit review | Approved security requirements, threat model, audit evidence, and security test environment | Review authentication controls against the organization’s approved OWASP baseline; validate SSO/audit requirements and penetration-test evidence. | Approved security test account and evidence | Findings satisfy the approved security baseline and enterprise audit requirements. PRD names standards/goals but does not enumerate controls or acceptance criteria. | P1 |

## Summary of generated test cases

| Category | Count | Coverage |
|---|---:|---|
| Functional and positive | 18 | Page rendering, fields, focus, validation, password handling, Remember me, authentication, recovery, identity providers, registration, branding, and context |
| Negative | 9 | Empty/missing/malformed/invalid credentials, whitespace, and recovery validation |
| Boundary and input robustness | 6 | Email/password limits, oversized input, Unicode, duplicate submit, and interrupted network |
| Accessibility | 5 | Keyboard, labels, screen readers, automated/manual WCAG review, and high contrast |
| Responsive and visual | 4 | Desktop/tablet/mobile, zoom/touch, orientation, and themes |
| Security and session | 8 | HTTPS, credential exposure, throttling, session security/logout, timeout, Remember me persistence, 2FA, and session fixation |
| Performance/reliability/scale | 9 | Sub-2-second target, assets, 99.9% availability, concurrency, success rate, regional performance, satisfaction, support volume, retention, and conversion |
| Integrations/user journey | 5 | Dashboard transition, analytics, support, trial registration, and onboarding |
| Compliance/enterprise | 2 | GDPR/CCPA and OWASP/enterprise audit review |
| **Total** | **66** | Functional, negative, boundary, and non-functional coverage; conditional cases require specified environments/evidence |

## Requirement traceability

| PRD requirement | Test Case IDs | Test method / status |
|---|---|---|
| Email/password login; secure validation; dashboard transition | TC-UI-001–009, TC-NEG-001–008, TC-BND-001–006, TC-INT-001 | UI-functional tests; valid login requires approved test account. Exact input limits are unspecified. |
| Remember me and configurable session management | TC-UI-007, TC-SEC-004–006, TC-SEC-008 | UI plus session/API/security validation; timeout and persistence duration need specification. |
| Optional MFA / 2FA | TC-SEC-007 | Requires 2FA-enabled test account and provider configuration. |
| Enterprise SSO; SAML/OAuth | TC-UI-013, TC-COMP-002 | Control presence is observable; full integration needs enterprise test tenant and protocol contract. |
| Real-time validation on blur; email format; password strength; error messages | TC-UI-004–005, TC-UI-016–017, TC-NEG-001–009, TC-BND-001–004 | UI validation; exact messages, strength rules, and boundary limits are not specified. Current HTML form is `novalidate` and has no required/min/max attributes. |
| Forgot password, secure token, email recovery, password complexity | TC-UI-010–012, TC-NEG-009, TC-BND-002 | Route/form UI is observable. Token security, email delivery, and complexity policy require API/mailbox/security evidence. |
| Mobile-responsive UI and touch usability | TC-RESP-001–003 | Browser/device UI automation plus manual viewport/zoom verification. |
| Auto-focus and clickable labels | TC-UI-003, TC-ACC-002 | UI/browser test; email focus and Remember me label association were observed. |
| Loading states and duplicate submission | TC-BND-005–006 | Requires controlled pending/slow response; PRD gives no timeout or loading-state design. |
| Screen readers, ARIA, keyboard navigation, high contrast, WCAG 2.1 AA | TC-ACC-001–005 | Automated accessibility scan plus manual assistive-technology review; cannot claim full conformance from axe alone. |
| VWO branding and Light/Dark theme | TC-UI-015, TC-RESP-004 | Branding UI-observable. Theme announcement is in PRD; no theme switch was observed on the current login view. |
| HTTPS, encryption, password storage, secure session, brute-force/rate limits | TC-SEC-001–006, TC-SEC-008 | Requires network/API/security/penetration testing; password storage cannot be verified from UI. |
| Under-2-second load, optimized assets, CDN/global performance | TC-NFR-001–002, TC-NFR-006 | Requires repeatable browser performance and deployment/network measurement; CDN/global claims require infrastructure evidence. |
| 99.9% uptime and thousands of concurrent attempts | TC-NFR-003–004 | Requires monitoring/SLO and authorized load-testing evidence. |
| Login success rate 95%+, user satisfaction 90%+, support reduction 20%, retention, and trial conversion | TC-NFR-005, TC-NFR-007–009 | Requires defined cohorts, periods, baselines, and analytics/survey/support data; not directly validated by UI cases. |
| Login analytics tracking | TC-INT-002 | Requires approved event schema and analytics/network observability; event names are not specified. |
| Customer support, free-trial registration, and post-registration onboarding | TC-INT-003–005 | Support control was not observed on current login view; trial link is observed. Full onboarding requires an approved test-account flow and documented checkpoints. |
| GDPR/CCPA, OWASP, enterprise policy/audit trail | TC-COMP-001–002 | Requires documented controls, audit evidence, security and compliance review; not provable with ordinary UI automation. |
| Biometric, adaptive authentication, PWA, personalization/A-B tests | — | Future enhancements in PRD; not part of current-login acceptance tests unless separately released and specified. |

## Missing information and execution blockers

1. Provide test-only valid/invalid accounts, tenant, account state, and account-lockout/reset policy.
2. Provide exact email/password syntax, length, complexity, trimming/case, and strength-indicator rules.
3. Define expected error and loading states, duplicate-submit behavior, and retry/network-timeout policy.
4. Define password-reset token policy, reset confirmation, test mailbox, and email-delivery evidence.
5. Confirm whether Light/Dark theme, high-contrast mode, support, SSO, social login, passkey, and 2FA are enabled for this environment.
6. Define session timeout, Remember me duration, logout, and secure-cookie/token acceptance criteria.
7. Define performance metric, browser/device, cache/network profile, percentile, repetitions, and asset budgets for the 2-second target.
8. Define load profile for “thousands” of concurrent users and success-rate calculation window/denominator.
9. Provide analytics event schema, support metrics baseline, privacy/data-flow documentation, and enterprise/security audit criteria.
10. Specify exact authenticated dashboard destination and stable elements for assertion.
11. Define regional coverage, user-satisfaction survey, support-ticket taxonomy, retention cohorts, and trial-conversion attribution for the PRD business KPIs.

## Self-validation

- Test case IDs are unique and grouped by scenario type.
- Every test case is mapped to PRD requirements or directly observed UI.
- Exact recovery behavior, credentials, limits, session timing, analytics events, and dashboard contents have not been fabricated.
- Requirements outside UI automation are explicitly identified as requiring API, security, performance, infrastructure, accessibility, or compliance evidence.
- The PRD summary says “over 4,000 brands across 90 countries”; that business context is not treated as a login test oracle.