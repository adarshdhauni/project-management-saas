# Taskflow remediation and verification

## Follow-up verification

The sections below record the earlier remediation pass. Their pending statuses and test counts describe that earlier run. The subsequent final verification produced the following results.

- An isolated MongoDB 8.0 replica set ran `npm test --prefix server` with **29 passed, 0 failed, 0 skipped**. The default run without `TEST_MONGODB_URI` passes six tests and skips the two database suites.
- Shared workspace and project writes now coordinate parent deletion with child creation. `server/test/concurrency.test.js` passed 18 controlled race cases, covering both operation orderings, plus authorization, rollback and media retry checks.
- The API integration suite passed authentication, session revocation, ownership transfer and rollback, invitations, task ordering and clearing, comments, archive restrictions and deletion cleanup. Email and Cloudinary delivery were mocked.
- Both lint commands, the client build and `git diff --check` passed.
- The public landing, login and password-recovery pages loaded. Mobile login layout and keyboard movement between fields were checked. Authenticated browser workflows and cookie forwarding remain unverified.
- The public API health endpoint returned 200. An anonymous login request without the local CSRF header reached validation with 400 on both Render and the Vercel rewrite. The local implementation rejects missing headers with 403. Untrusted-origin preflight returned 500 without CORS permission. Confirm the deployed revision and proxy topology before release sign-off.

No production configuration or application data was changed during the smoke checks.

## Earlier remediation pass

This report records the implementation changes against the historical [technical audit](TASKFLOW_TECHNICAL_AUDIT.md) and the pre-existing root README. The historical audit and [README template](README_TEMPLATE.md) remain unchanged. Status describes source changes and the verification actually performed. Database and browser acceptance remain open.

## A. Finding register

### Correctness and configuration

| Historical finding | Status | Cause, correction and evidence |
|---|---|---|
| Ownership reference stays with the previous owner, audit sections 4, 22 | Fixed in source, database test pending | Membership-only updates left `Workspace.owner` stale. `server/src/services/workspace.service.js` now updates the workspace and both roles in `withTransaction`, checks the requester and target in the transaction, and writes the same workspace document on competing transfers. Previous owner becomes admin. |
| Invitation list shadowed, sections 7, 22 | Fixed in source, database test pending | Static GET now precedes `/:workspaceId` in `server/src/routes/workspace.routes.js`. |
| Avatar removal response inconsistent, sections 4, 20, 22 | Fixed in source | `server/src/controllers/user.controller.js` uses the same `ApiResponse(data, message)` order as upload. |
| Empty task fields omitted, sections 4, 22, 23 | Fixed in source, browser test pending | `client/src/features/task/components/TaskDialog.jsx` and related form code send clearing values for optional fields. |
| Task ordering collisions and precision, sections 4, 22 | Fixed in source, database concurrency test pending | `server/src/services/task.service.js` locks a project revision for creation and moves, recalculates position and normalizes small gaps or collisions. `server/src/repositories/project.repository.js` and `task.repository.js` contain the writes. No status-column board exists. |
| Workspace deletion leaves records and media, sections 8, 22 | Fixed in source, database and provider tests pending | Workspace deletion removes invitations and notifications with other related documents. `server/src/services/media-cleanup.service.js` queues logo deletion in the transaction. `server/src/jobs/media-cleanup.job.js` retries outside it. Project and task deletions also remove related notifications. |
| External image operations cannot roll back with MongoDB, sections 4, 8, 21 | Fixed in source, provider test pending | Avatar and logo replacement/removal queue old assets in the reference-change transaction. Failed uploads attempt deletion and queue a retry on provider failure. Unknown commit results or simultaneous provider and database failure require reconciliation. See `server/src/services/user.service.js`, `workspace.service.js` and `media-cleanup.service.js`. |
| Missing local API proxy, sections 14, 22 | Fixed in source | `client/vite.config.js` proxies `/api` in dev and preview, with `API_PROXY_TARGET` from `client/.env.example`. Production rewrite remains in `client/vercel.json`. |
| Undeclared nodemon, sections 14, 16, 22 | Fixed | `server/package.json` uses Node's built-in `node --watch src/server.js`. |
| Missing tracked environment examples, sections 22 | Fixed | `server/.env.example` and `client/.env.example` are allowed by `.gitignore`. Values are placeholders. |
| Node version and reproducibility, sections 23 | Partially resolved | `.nvmrc` and `.github/workflows/ci.yml` select Node 22.14.0. CI uses both lockfiles with `npm ci`. The workflow has not run on GitHub. |
| Lint failures, sections 18, 22 | Fixed and verified | Both ESLint commands exit 0 with no errors or warnings. Unused imports, hook dependencies, undefined handlers and component exports were corrected without disabling lint rules. |
| No automated tests, sections 18, 22 | Partially resolved | `server/test` contains Node tests and an opt-in replica-set API suite. Six tests passed locally and one suite skipped. CI is configured, unexecuted. |
| Missing CI, sections 17, 22 | Implemented, hosted run pending | `.github/workflows/ci.yml` installs dependencies, starts an isolated MongoDB replica set, runs tests and lint, and builds the client. |
| Inaccurate root README, sections 24 | Corrected | Root `README.md` describes Taskflow, removes broken screenshot embeds, and documents current configuration, security and tests. Historical ecommerce content remains in `docs/README_TEMPLATE.md`. `docs/ARCHITECTURE.md` may still describe planned boards and lists. |

### Security and authentication

| Historical finding | Status | Cause, correction and evidence |
|---|---|---|
| Same-second refresh tokens may match, sections 9, 10, 22 | Fixed and unit tested | `server/src/models/user.model.js` signs a random UUID `jti`. Session hashes remain SHA-256. |
| Replay and concurrent refresh, sections 9, 21 | Fixed with mocked concurrency test | `server/src/repositories/session.repository.js` conditionally replaces the current hash only for an active session. One request wins. Replays fail without revoking the winning session. Real database race test remains pending. |
| Access tokens survive revocation, sections 9, 10, 22 | Fixed in source, API test pending | Access JWTs include `sid` and `server/src/middlewares/protect.middleware.js` checks the active session. Logout and password changes/reset revoke sessions. Older access tokens without `sid` are rejected. |
| CSRF missing, sections 10 | Fixed and HTTP tested | `server/src/app.js` requires `X-Taskflow-Request: 1` on unsafe methods and enforces credentialed CORS. `client/src/redux/api/apiSlice.js` supplies the header. Cross-site form requests lack it and cross-origin scripts must pass preflight. |
| Production localhost CORS, sections 10 | Fixed and HTTP boundary tested | `server/src/app.js` includes localhost only outside production. Production uses the configured origin. A development preflight and rejected origin were tested. Production browser forwarding remains unverified. |
| No sensitive-route limits, sections 10 | Fixed and HTTP tested | `server/src/app.js` adds sensitive and refresh limiters alongside the global limiter. Invalid login requests reached 429 in the test. The default stores are process-local. |
| Proxy trust and distributed limits, sections 10, 23 | Partially resolved | `server/src/app.js` trusts one proxy hop. Actual Render/Vercel topology and spoof resistance require deployed verification. Shared storage is needed for limits across instances. |
| Unused sanitization and HPP packages, sections 10 | Removed | `server/package.json` and lockfile no longer declare `express-mongo-sanitize` or `hpp`. They were unmounted. Zod schemas and explicitly constructed filters provide the current input boundary. Review new routes for operator injection. |
| Regex metacharacters in task/member searches, sections 10 | Fixed and unit tested | `server/src/utils/escape-regex.utils.js` escapes literal search input. Repositories use escaped patterns. Unanchored searches may still scan large collections. |
| Email changes lack verification, sections 10, 22 | Fixed in source, provider/database test pending | `server/src/services/user.service.js` requires the current password, saves a hashed 15-minute token and requests delivery through Resend. `server/src/routes/user.routes.js` exposes confirmation. Confirmation updates email and revokes sessions in a transaction. |
| Password hashing and token configuration, sections 9, 10 | Fixed in source | The user pre-save hook uses `BCRYPT_SALT_ROUNDS`. `server/src/config/env.js` requires distinct secrets and valid duration syntax. Password changes and resets clear pending email changes. |
| Cookie settings, sections 9, 17 | Fixed in source, deployed behavior pending | `server/src/constants/cookieOptions.js` uses HttpOnly and path /, Secure/SameSite=None in production, Lax without Secure locally. Lifetimes follow configured durations. |
| Error disclosure and logs, sections 10, 20 | Partially resolved | `server/src/middlewares/error-handler.middleware.js` hides unexpected errors in production. Development includes stacks. Password-reset delivery failure returns the generic response and logs no token. Provider logs and operational telemetry need review. |

### Other audit findings and recommendations

| Historical finding | Status | Evidence and disposition |
|---|---|---|
| Task board and project-level membership, sections 3, 22 | Not applicable to current scope | `client/src/features/project/components/ProjectTasks.jsx` implements a sortable list. Workspace membership grants task access regardless of assignment. A column board or project-specific roles would be product changes. |
| Base UI versus Radix, sections 2, 22 | Already resolved in current README | `client/src/components/ui` uses Base UI primitives. The README describes shadcn-style components. |
| Invitation delivery, sections 4, 22 | Existing behavior retained | `server/src/services/workspace.service.js` creates invitation records and in-app notifications for existing users. No invitation email delivery is implemented. |
| Invitation cancellation, sections 22 | Unresolved product feature | No cancellation route or UI. Add only with explicit authorization and notification lifecycle rules. |
| Session management interface, sections 22 | Unresolved product feature | Server sessions exist. No device/session management UI. |
| Notification cleanup, sections 22 | Fixed for workspace/project/task deletion in source | `server/src/repositories/notification.repository.js` provides targeted deletion. Database tests remain pending. Review additional deletion paths when adding entity types. |
| No real-time transport or polling, sections 22 | Unresolved product choice | `client/src/features/notification` fetches via RTK Query. Consider polling or push only after choosing freshness and load targets. |
| Billing, sections 22 | Not implemented | No billing, entitlement or subscription workflow. Do not advertise paid plans. |
| Shared rate limits and cron coordination, sections 23.5 | Partially resolved | Media cleanup uses a leased database job. Invitation expiration still runs per process via `server/src/jobs/expireWorkspaceInvitations.job.js`. Use shared limit storage and review multi-instance scheduling before scaling. |
| Search plans, cursor pagination, cache invalidation, bundle sizing, sections 23.4 | Unresolved measurement work | `server/src/repositories` uses regex aggregation and offset pagination. `client/src/redux/api/apiSlice.js` uses broad tags. Vite produces `dist/stats.html`. Measure query plans and real workloads before redesigning. |
| Image concurrency, sections 23.4 | Unresolved | `server/src/services/image-processing.service.js` limits input pixels and encodes 512 × 512 WebP. No application-wide concurrency limit or load measurement. |
| Frontend state and feedback, sections 11, 20, 23.7 | Partially resolved | Route lazy imports, search debounce, optional-field clearing, reorder failure feedback and profile updates were reviewed and corrected in `client/src/routes/Router.jsx`, feature components and hooks. Cross-tab refresh and browser workflows remain unverified. |
| Focus, forms, responsive navigation, sections 13, 23.7 | Partially resolved | Static review covered Base UI dialogs, keyboard drag sensors and responsive layouts. Automated lint fixes and focus handling were applied. Full keyboard, screen-reader and contrast testing remains open. |
| SEO, screenshots and performance artifacts, sections 12, 24 | Partially resolved | `client/index.html` now declares the actual 2400 × 1260 OG dimensions. Public sitemap, robots and route metadata exist. No fresh Lighthouse or Agentic Browsing report was available. No authenticated screenshots were captured. |
| Documentation and deployment, sections 17, 23.6, 23.9 | Partially resolved | `client/vercel.json` contains the API rewrite and SPA fallback. No Render manifest is present. Hosting dashboard, Atlas configuration, email sender and deployed cookie forwarding remain unverified. OpenAPI and separate readiness checks are not implemented. |
| Logging, backups and monitoring, sections 23.9 | Unresolved operational work | `server/src/app.js` uses Morgan in development and `server/src/server.js` logs startup. Structured logs, provider alerts, backup/restore procedures and readiness monitoring require deployment configuration. |
| Frontend template and historical architecture docs, sections 22, 24 | Historical discrepancy | `client/README.md` and `docs/ARCHITECTURE.md` may describe templates or planned features. Root README is the current entry point. Historical audit remains intact. |

### Remaining recommendations from the historical audit

| Audit area | Disposition |
|---|---|
| Security sections 10.12 | The token, revocation, CSRF, rate-limit, regex, CORS, email verification, secret and duration changes are recorded above. Unused middleware was removed. Cross-workspace and revocation tests are in the opt-in integration suite and still need a real database run. |
| Testing sections 23.1 | API cases cover invitation acceptance, permissions, task ordering, archive, media and deletion. Real transactions are unverified locally. Add browser tests for initialization, invitation acceptance, reorder rollback and form clearing. |
| Data consistency sections 23.3 | Ownership, routing, cascade cleanup, media retries and task-position normalization were implemented. Review remaining authorization checks outside transactions and concurrent parent deletion versus child creation. No database foreign keys enforce these relationships. |
| Performance sections 23.4 | Query plans, cursor pagination, narrower cache invalidation, search indexes and image concurrency limits remain measurement-driven work. Bundle visualization is configured in `client/vite.config.js`. No production benchmark was available. |
| Scaling sections 23.5 | Media deletion uses a leased retry job. Shared rate limits, invitation-job coordination, image worker isolation and connection/latency monitoring remain deployment decisions. |
| Developer experience sections 23.6 | Node watch, version pin, environment examples, local proxy, lint and CI configuration were added. Hosted CI is unverified. An OpenAPI specification remains optional. The client template README remains historical. |
| User experience sections 23.7 | Avatar state, clearing task fields and reorder feedback were corrected in source. Login now restores an internal dashboard destination. Notification freshness and full keyboard/focus testing remain open. |
| Product sections 23.8 | Invitation cancellation, session/device management, notification preferences, advanced reporting and a status-column board remain product decisions. Email-change verification is implemented. Billing remains absent. |
| Infrastructure sections 23.9 | Bundle visualization runs without opening a browser. Render configuration, separate readiness checks, structured logging, backup/restore, provider alerts and a production email sender require operational work. |

Historical error-handling findings in section 20 also included silent catches, avatar-specific upload errors and inconsistent response shapes. Query retry catches now explain the query state handling, task creation reports refresh failures, upload errors use image-neutral wording, and avatar removal uses the standard response shape. Review individual controllers when introducing new response types.


## B. Implemented changes

- **Backend correctness** — Reordered invitation routing, synchronized workspace ownership, fixed avatar response shape and removed direct task-position updates from the general update schema. Workspace members retain permission to edit tasks regardless of assignment.
- **Authentication and security** — Added refresh UUIDs, atomic rotation and active-session checks on protected requests. Added CSRF header enforcement, scoped rate limits, production CORS restriction, email-change confirmation and literal regex escaping. Removed two unused security dependencies.
- **Database and transactions** — Added project revision writes for ordering and normalization, explicit cascade cleanup and a retryable media-deletion outbox. External media operations remain outside MongoDB transactions.
- **Frontend** — Updated profile confirmation, route loading, local task form clearing, search debounce, failure feedback and stale state handling. Existing designs and the sortable task list remain.
- **Development configuration** — Added Vite proxy and environment examples, local cookie settings, Node watch script, tests and CI configuration.
- **Code quality** — Corrected lint errors in hooks, imports, context and UI exports. The server and client both pass ESLint.

## C. Lint results

| Command | Result |
|---|---|
| `npm run lint --prefix client` | Exit 0, zero errors and warnings |
| `npm run lint --prefix server` | Exit 0, zero errors and warnings |

## D. Automated testing

The built-in Node.js `node:test` runner, assertions and HTTP `fetch` avoid an additional test framework or HTTP client dependency. The test script is in `server/package.json`. No testing library dependency was added.

| File | Coverage and execution |
|---|---|
| `server/test/security.test.js` | Passed — image validation and WebP conversion, same-second refresh uniqueness, literal regex behavior, HTTP CSRF/CORS and preflight, login rate limiting. |
| `server/test/auth.test.js` | Passed — refresh rotation, concurrent requests, replay, invalid and expired JWTs using a mocked session repository. |
| `server/test/integration.test.js` | Skipped locally — opt-in real replica-set API workflows for registration, login, refresh, transfer and rollback, invitation permissions and acceptance, task permissions and ordering, archive, media with a mocked provider, logout, email verification, password reset/change and deletion cleanup. These cases have not been executed here. |
| `server/test/test-env.js` | Supplies isolated placeholder configuration before application imports. |

Run `npm test --prefix server`. To exercise transactions, start an **isolated local unauthenticated replica set**, then set `TEST_MONGODB_URI` to `mongodb://127.0.0.1:27017/?replicaSet=rs0` before running the same command. The suite checks the host, creates a random test database and drops only that database afterward. Do not point it at production. Resend delivery is mocked.

A unit test isolates a small function or boundary and can mock persistence. An integration test exercises HTTP routing, middleware, services and real MongoDB behavior together. The mock concurrency test does not establish database atomicity. Add a `test(...)` case in the matching test file and include new files in the test script. Run a single file with `node --test test/auth.test.js` from `server`. Inspect the first failing assertion, status and stack, then check test configuration and replica-set primary state for database failures.

## E. Lighthouse and SEO

| Supplied baseline | Performance | Accessibility | Best Practices | SEO | Agentic Browsing |
|---|---:|---:|---:|---:|---:|
| Desktop | 100 | 100 | 100 | 100 | 2/4 |
| Mobile | 99 | 100 | 100 | 100 | 2/4 |

No new desktop or mobile scores were measured. Lighthouse was unavailable in this environment. No detailed Agentic Browsing finding report was supplied, so the missing two checks cannot be diagnosed reliably. `client/index.html` now declares the OG image's actual 2400 × 1260 dimensions. The existing canonical, robots, sitemap and structured-data implementation was retained. Verify the deployed output and run fresh audits when tooling is available.

## F. README and screenshots

The root README retains its section structure and updates authentication, ownership, deletion, task ordering, API, security, setup, environment, scripts, tests, deployment caveats and future improvements. It records supplied scores separately from local verification. Screenshot embeds pointing to missing files were replaced by a ten-item capture list.

No screenshots were added. The public landing page was accessible, but a signed-in test account and populated test workspace were unavailable. Capture the ten listed states from a test account with non-sensitive data and consistent viewport sizes, then add the image links.

## G. Verification

| Command | Actual outcome |
|---|---|
| `npm run lint --prefix server` | Passed, exit 0 |
| `npm run lint --prefix client` | Passed, exit 0 |
| `npm test --prefix server` | Exit 0, 6 passed, 1 skipped |
| `npm run build --prefix client` | Passed, Vite production build |
| `node --check` across `server/src` and `server/test` | 111 JavaScript files checked, zero failures |
| `git diff --check` | Passed |
| `npm uninstall --prefix server --offline --ignore-scripts express-mongo-sanitize hpp` | Passed, manifest and lockfile updated |

Node 22.14.0 and npm 10.9.2 were used. No production database was accessed. The hosted CI job and a clean `npm ci` installation were not executed locally. No deployment or commit was made.

## H. Remaining issues

| Severity | Issue and reason | Next action |
|---|---|---|
| High | Real transaction, authorization and session workflows remain unverified without a local replica set. | Run the opt-in integration suite or the configured CI job and fix any failures. |
| High | Deployment cookie forwarding, proxy trust and client IP identification are not verified. | Check the deployed topology and run authenticated browser and rate-limit tests with a test account. |
| High | Concurrent parent deletion and child creation can race because some services check membership or parent existence outside their transaction and do not write a shared parent document. | Add a shared write boundary for conflicting operations and test deletion against simultaneous creation and membership changes. |
| Medium | Media cleanup cannot be guaranteed after an unknown commit result or simultaneous provider and database failure. | Reconcile provider assets and test provider failure paths. |
| Medium | Browser workflows, accessibility and responsive behavior lack automated end-to-end coverage. | Test login, invitations, reorder, profile changes, keyboard navigation and screen readers. |
| Medium | No shared rate-limit store or cross-tab refresh coordination. | Evaluate when scaling and test simultaneous tabs. |
| Medium | Search scans, offset pagination, image concurrency and broad cache invalidation have no workload measurements. | Measure query plans, latency, memory and bundle output before changing architecture. |
| Medium | Hosted CI and clean installs have not run. | Run the workflow on GitHub and inspect the replica-set startup and test logs. |
| Medium | Provider delivery, backup/recovery, structured logging and readiness monitoring are unverified or unconfigured. | Configure operational monitoring and test restore procedures. |
| Low | Ten genuine screenshots and fresh Lighthouse/Agentic reports are missing. | Capture test-account screens and run desktop/mobile audits with actionable reports. |
| Product decision | Invitation cancellation, session management, billing and a status-column board are absent. | Prioritize according to product requirements. |

## I. Final assessment

Source-level remediation, lint and the client build are complete for the changes described. The acceptance criteria remain **partially met**. Real database transactions, deployed behavior, authenticated browser workflows, screenshots and fresh performance audits still need verification. Passing isolated tests and lint do not establish production readiness.
