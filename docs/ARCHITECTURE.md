# Taskflow Architecture

This document describes the current implementation. The [root README](../README.md) contains setup instructions and the API overview. The [technical audit](TASKFLOW_TECHNICAL_AUDIT.md) is a historical snapshot of the earlier codebase.

## System boundaries

Taskflow is a React single-page application with an Express REST API and MongoDB persistence. The client sends relative `/api` requests. Vite proxies them to the local server during development and preview. On Vercel, `client/vercel.json` rewrites them to the configured Render API URL and falls back to `index.html` for client routes.

```mermaid
flowchart LR
    B[Browser / React Router] --> Q[RTK Query]
    Q --> P[Vite proxy or Vercel rewrite]
    P --> E[Express API]
    E --> C[Controllers]
    C --> S[Services]
    S --> R[Repositories / Mongoose]
    R --> D[(MongoDB)]
    S --> I[Cloudinary]
    S --> M[Resend]
```

The hosting URLs are project configuration. Hosting dashboard settings and database hosting are not defined by the repository.

## Request and state handling

- `client/src/redux/api/apiSlice.js` configures cookie credentials and the `X-Taskflow-Request` header. Feature APIs inject endpoints into the shared RTK Query slice.
- Redux stores authentication state. RTK Query caches server responses and invalidates tags after mutations. Forms, dialogs and optimistic task ordering use local React state.
- An async mutex coordinates refresh requests within one browser runtime. After a successful refresh the client retries the original request. Separate tabs can still race.
- Express applies CORS, security headers, body limits, rate limits and the custom header check before routing. Route middleware verifies identity and validates input. Controllers call services, which enforce resource permissions and use repositories for persistence.
- Errors pass through `server/src/middlewares/error-handler.middleware.js`. The client displays request feedback through component states and toasts.

## Identity and authorization

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Auth API
    participant D as MongoDB
    B->>A: Register or log in
    A->>D: Create session with refresh-token hash
    A-->>B: User and HTTP-only cookies
    B->>A: Protected request
    A->>D: Check active session and user
    A-->>B: Resource response
    B->>A: Refresh after 401
    A->>D: Conditionally replace current refresh hash
    A-->>B: Rotated cookies
```

`server/src/middlewares/protect.middleware.js` verifies the access JWT and looks up the active session and user. The refresh endpoint verifies the refresh JWT and atomically replaces the matching active session hash. Only one concurrent use of a token can win. Logout revokes the matching session. Password changes, password resets and confirmed email changes revoke all user sessions.

Cookies are HTTP-only and use `Secure` and `SameSite=None` when `NODE_ENV=production`. Development uses `SameSite=Lax` without `Secure`. Actual deployed cookie forwarding remains unverified.

Services resolve the workspace and check membership and operation-specific roles. Members can create projects and manage tasks in active projects regardless of assignment. Owners manage workspace settings and invitations. Owners and admins can edit, archive, restore and delete projects and may moderate comments. Archived projects remain readable.

## Data and transactions

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    USER ||--o{ WORKSPACE_MEMBER : joins
    WORKSPACE ||--o{ WORKSPACE_MEMBER : contains
    USER ||--o{ WORKSPACE : owns
    WORKSPACE ||--o{ WORKSPACE_INVITATION : has
    WORKSPACE ||--o{ PROJECT : contains
    PROJECT ||--o{ TASK : contains
    USER o|--o{ TASK : assigned
    TASK ||--o{ COMMENT : has
    USER ||--o{ COMMENT : authors
    WORKSPACE ||--o{ ACTIVITY : records
    WORKSPACE ||--o{ NOTIFICATION : relates
    USER ||--o{ NOTIFICATION : receives
```

Mongoose schemas live in `server/src/models/`. References are maintained by application code. MongoDB does not enforce foreign keys.

Workspace deletion explicitly removes related records. Project deletion removes tasks, comments and related notifications. Workspace-level operations write a workspace mutation revision. Task and comment writes use the project document as a shared write boundary with project deletion. This prevents a concurrent child creation from committing an orphan after deletion. Transaction helpers use `withTransaction` to retry transient conflicts. The database must support transactions.

Task ordering uses numeric positions, normally spaced by 1,000. Creation and moves write a project revision. Moves calculate a position between neighbors and normalize positions when gaps become too small or collisions are detected. The UI provides a sortable project list with rollback on failed moves.

## External services and jobs

- Multer and file-signature checks validate image uploads. Sharp produces 512 × 512 WebP images with a 16-million-pixel input limit. Cloudinary stores the images.
- Replaced or removed image IDs are queued in the `MediaCleanup` collection. A scheduled job retries deletion outside the database transaction. Unknown commit results and simultaneous provider/database failures can require reconciliation.
- Resend is used for password-reset and email-change verification messages. Workspace invitations are records and in-app notifications for existing users.
- An invitation expiration job runs every 15 minutes. The media cleanup job runs every minute.

## Operational limits

The API uses process-local rate limiting and trusts one proxy hop. Confirm the actual forwarding topology before relying on client IP identification. Search uses bounded results and regex-based queries. List endpoints use offset pagination.

The last local verification passed the full replica-set test run, lint and client build. The public deployment responded, but an anonymous login request without the custom CSRF header reached validation. The deployed backend therefore needs to be aligned with the reviewed source. Authenticated production workflows, proxy topology and cookie forwarding remain unverified. See [the remediation report](REMEDIATION_REPORT.md) for the verification history.
