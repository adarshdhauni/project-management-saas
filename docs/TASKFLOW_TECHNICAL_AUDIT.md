# Taskflow — Complete Technical Audit

> Historical snapshot of the earlier implementation. Some findings describe behavior that has since changed. For current architecture and subsequent verification, see [Architecture](ARCHITECTURE.md) and the [remediation report](REMEDIATION_REPORT.md).

**Audit scope** — Repository source, configuration, dependencies, database schemas, API routes, frontend workflows, security, deployment configuration, and documentation.

**Audit method** — Static implementation inspection and read-only ESLint execution.

**Repository** — [github.com/adarshdhauni/project-management-saas](https://github.com/adarshdhauni/project-management-saas)

**Frontend** — [Taskflow live application](https://project-management-saas-three.vercel.app/)

**Backend** — [Taskflow API](https://project-management-saas-vaet.onrender.com)

### Audit boundaries

- Both `client/` and `server/` were inspected.
- Backend routes were traced through controllers, services, repositories, validators, and Mongoose models.
- Frontend routes, API definitions, state management, major interactions, and supporting components were inspected.
- ESLint was executed without automatic fixes.
- No project files were modified, created, deleted, or refactored.
- No database operations were executed.
- Production application behavior, hosting account settings, and external service delivery are **Not verified**. External URL inspection was unavailable.
- Runtime behavior inferred from source is identified where relevant.

### Most important findings

| Finding | Impact |
|---|---|
| The application implements a sortable task list, not a Kanban board with draggable status columns | README accuracy |
| The UI uses Base UI primitives in shadcn-style components | Radix UI should not be presented as the active component foundation |
| Local Vite configuration has no API proxy | Local frontend API requests need additional configuration |
| `server` development script uses `nodemon`, which is absent from the server manifest and lockfile | Fresh installations may not support `npm run dev` |
| Refresh JWTs can be identical when generated within the same second | Token rotation has a replay-resistance limitation |
| Access tokens are not checked against session revocation | Logout and password changes do not immediately invalidate existing access JWTs |
| Invitation delivery uses in-app notifications | No invitation email delivery is implemented |
| Workspace ownership transfer updates membership roles but leaves `Workspace.owner` unchanged | Stored ownership can become inconsistent |
| Both frontend and backend lint checks fail | No clean lint baseline |
| Existing README contains unrelated ecommerce material and broken screenshot references | README requires substantial correction |

---

## 1. Project Overview

Taskflow is a full-stack project management application that helps teams organize work into private workspaces, manage projects and tasks, assign work to members, collaborate through comments, and monitor changes through activity feeds and notifications.

The application consists of a React single-page application communicating with an Express REST API. MongoDB stores application data through Mongoose models. The backend implements cookie-based authentication, persistent refresh sessions, workspace-scoped authorization, request validation, image processing, and transactional multi-document operations.

### Project metadata

| Field | Verified information |
|---|---|
| Project name | Taskflow |
| Project type | Full-stack project management SaaS application |
| Architecture | React SPA, Express REST API, MongoDB persistence |
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| State management | Redux Toolkit and RTK Query |
| Styling | Tailwind CSS, shadcn-style components, Base UI |
| Authentication | JWT access and refresh tokens in HTTP-only cookies |
| Session storage | MongoDB `Session` documents |
| Validation | Zod on the backend |
| Image processing | Sharp and file-type |
| Image storage | Cloudinary |
| Email | Resend for password-reset emails |
| Frontend hosting | Vercel configuration present |
| Backend hosting | Render URL referenced by deployment configuration |
| Database hosting | MongoDB Atlas identified in existing documentation, actual hosting **Not verified** |
| Source language | JavaScript and JSX |
| License | MIT, `LICENSE` |
| Repository | [Taskflow on GitHub](https://github.com/adarshdhauni/project-management-saas) |

### Intended users

The implementation supports individuals and collaborative teams that need to:

- Separate projects into private workspaces.
- Invite existing registered users to a workspace.
- Assign tasks and track status, priority, and due dates.
- Maintain a searchable record of work and collaboration.
- Control workspace management through owner, admin, and member roles.
- Review changes and receive relevant in-app notifications.

These use cases are supported by the implementation. Specific market positioning and intended organization size are not enforced in code.

### Main capabilities

- Account registration, login, logout, password reset, and password change.
- Private workspaces with membership management.
- Project creation, editing, archiving, restoration, and deletion.
- Task creation, assignment, updates, deletion, filtering, and reordering.
- Task comments with editing and deletion permissions.
- Workspace activity history.
- In-app notifications and invitation responses.
- Global search across accessible workspace resources.
- Profile and workspace images.
- Responsive layouts and light/dark appearance settings.

### Architecture and deployment

The frontend routes are handled by React Router. Browser requests use relative `/api/v1` URLs with credentials included. In the deployed frontend configuration, Vercel rewrites `/api/*` requests to the Render backend.

The backend validates requests, authenticates users, checks workspace membership and permissions, then reads or writes MongoDB documents. Cloudinary handles uploaded images, and Resend is used for password recovery.

**Evidence**

- `client/src/routes/Router.jsx`
- `client/src/redux/api/apiSlice.js`
- `client/vercel.json`
- `server/src/app.js`
- `server/src/server.js`
- `server/src/database/connectDB.js`
- `server/src/services/`
- `server/src/models/`

---

## 2. Technology Stack

### Frontend

Versions below are declared dependency ranges from `client/package.json`, unless otherwise noted.

| Technology | Version | Actual use |
|---|---|---|
| React | `^19.2.7` | Application rendering and component state |
| React DOM | `^19.2.7` | Browser rendering |
| Vite | `^8.1.1` | Development server and production bundling |
| `@vitejs/plugin-react` | `^6.0.3` | React integration with Vite |
| React Router DOM | `^7.18.1` | Browser routes, nested layouts, navigation, URL parameters |
| Redux Toolkit | `^2.12.0` | Authentication slice and RTK Query |
| React Redux | `^9.3.0` | Store provider and state access |
| RTK Query | Included in Redux Toolkit | API queries, mutations, caching, invalidation |
| `async-mutex` | `^0.5.0` | Coordinates refresh-token requests |
| Tailwind CSS | `^4.3.2` | Utility-based styling and design tokens |
| `@tailwindcss/vite` | `^4.3.2` | Tailwind integration with Vite |
| shadcn | `^4.13.0` | Component tooling and generated UI conventions |
| `@base-ui/react` | `^1.6.0` | Dialogs, menus, selects, popovers, toast, and other primitives |
| Lucide React | `^1.24.0` | Icons |
| `class-variance-authority` | `^0.7.1` | Component variants |
| `clsx` | `^2.1.1` | Conditional class composition |
| `tailwind-merge` | `^3.6.0` | Tailwind class conflict resolution |
| `cn` | `^0.2.5` | Class composition in several UI components |
| `cmdk` | `^1.1.1` | Command component primitives |
| `@dnd-kit/core` | `^6.3.1` | Drag-and-drop context and sensors |
| `@dnd-kit/sortable` | `^10.0.0` | Sortable task rows |
| `@dnd-kit/utilities` | `^3.2.2` | Drag transform utilities |
| `react-easy-crop` | `^6.2.4` | Avatar and workspace logo cropping |
| `react-day-picker` | `^10.0.2` | Calendar component implementation |
| `date-fns` | `^4.4.0` | Date-related utilities |
| `next-themes` | `^0.4.6` | System, light, and dark theme handling |
| `@fontsource-variable/geist` | `^5.2.9` | Geist font assets |
| `tw-animate-css` | `^1.4.0` | Animation utilities |

### Frontend implementation notes

**UI foundation**

The repository contains shadcn-style components in `client/src/components/ui/`, but their implementations import Base UI primitives.

Examples include:

- `client/src/components/ui/dialog.jsx`
- `client/src/components/ui/alert-dialog.jsx`
- `client/src/components/ui/dropdown-menu.jsx`
- `client/src/components/ui/popover.jsx`
- `client/src/components/ui/select.jsx`
- `client/src/components/ui/toast.jsx`
- `client/src/components/ui/sheet.jsx`

`client/components.json` specifies the `base-nova` style.

**Discrepancy** — Radix UI is not the active primitive library demonstrated by these components. Document the stack as **Tailwind CSS, shadcn-style components, and Base UI**.

**Forms**

Forms use React state, event handlers, and custom validation. Password validation helpers are located in `client/src/validations/password.validation.js`.

No dedicated React Hook Form or Formik integration was identified. Zod validation is implemented on the server.

### Backend

| Technology | Version | Actual use |
|---|---|---|
| Node.js | No root version specified | Server runtime |
| Express | `^5.2.1` | HTTP routing and middleware |
| MongoDB | Server version **Not verified** | Document database |
| Mongoose | `^9.7.4` | Schemas, queries, population, aggregation, transactions |
| Zod | `^4.4.3` | Environment and request validation |
| `jsonwebtoken` | `^9.0.3` | JWT signing and verification |
| `bcrypt` | `^6.0.0` | Password hashing and comparison |
| `cookie-parser` | `^1.4.7` | Cookie parsing |
| `cors` | `^2.8.6` | Origin allowlist and credentialed requests |
| `helmet` | `^8.2.0` | Security response headers |
| `express-rate-limit` | `^8.5.2` | Global request rate limiting |
| `compression` | `^1.8.1` | Response compression |
| `morgan` | `^1.11.0` | Development request logging |
| `dotenv` | `^17.4.2` | Environment loading |
| `ms` | `^2.1.3` | Cookie lifetime conversion |
| `multer` | `^2.2.0` | Multipart image uploads |
| `file-type` | `^22.2.0` | File signature detection |
| `sharp` | `^0.35.5` | Image decoding, resizing, WebP conversion |
| `cloudinary` | `^2.11.0` | Remote image upload and deletion |
| `resend` | `^6.17.2` | Password-reset email requests |
| `node-cron` | `^4.6.0` | Invitation expiration job |
| `slugify` | `^1.6.9` | Workspace slug generation |

### Declared dependencies without demonstrated active use

| Dependency | Finding |
|---|---|
| `express-mongo-sanitize` | Declared, but not mounted in `server/src/app.js` |
| `hpp` | Declared, but not mounted in the application |
| `rollup-plugin-visualizer` | Active in Vite configuration, used for bundle reports |
| `shadcn` | Component tooling, not evidence that every runtime component uses the CLI |
| `@types/node`, `@types/react`, `@types/react-dom` | Development type packages in a JavaScript project |

### Development tooling

Both applications use ESLint and `eslint-plugin-simple-import-sort`.

The client additionally uses React Hooks and React Refresh lint plugins, Prettier-related tooling, and Vite.

### Infrastructure

| Component | Evidence |
|---|---|
| Vercel | `client/vercel.json` |
| Render backend URL | `client/vercel.json` |
| MongoDB connection | `server/src/database/connectDB.js` |
| Cloudinary | `server/src/config/cloudinary.js` |
| Resend | `server/src/config/resend.js` |
| npm | `client/package-lock.json`, `server/package-lock.json` |

Both lockfiles use lockfile version 3.

The lockfiles resolve, among other packages, Vite `8.1.4`, Express `5.2.1`, Mongoose `9.7.4`, and Sharp `0.35.5`.

---

## 3. Project Highlights

The following highlights are appropriate for a README when described with their actual limitations.

| Highlight | Implementation evidence |
|---|---|
| Workspace-scoped collaboration | Membership checks in `workspace.service.js`, `project.service.js`, `task.service.js` |
| Persistent authentication sessions | `session.model.js`, `session.repository.js`, `auth.service.js` |
| Role-based management | `workspace.service.js`, `project.service.js`, `comment.service.js` |
| Task assignment and tracking | `task.service.js`, `task.model.js`, `TaskDialog.jsx` |
| Persistent task ordering | `moveTask` in `task.service.js`, `ProjectTasks.jsx` |
| Search across resources | `search.service.js` and repository aggregation pipelines |
| Activity history | `activity.model.js`, `activity.service.js` |
| In-app notifications | `notification.model.js`, `notification.services.js` |
| Transactional operations | Workspace creation, project deletion, task mutations, password changes |
| Image processing | `image-processing.service.js`, `cloudinary.service.js` |
| API cache management | `client/src/redux/api/apiSlice.js` and feature API modules |
| Responsive navigation | `WorkspaceSidebar.jsx`, `MobileWorkspaceSidebar.jsx` |
| Route-level code splitting | `client/src/routes/Router.jsx` |
| SEO implementation | `client/index.html`, `client/src/components/seo/` |

### Features that should not be advertised as implemented

- Multiple Kanban boards per project.
- Dragging tasks between status columns.
- Subscription billing or paid plans.
- Email-based workspace invitations.
- Real-time WebSocket notifications.
- Dedicated session-management UI.
- Automated test coverage.
- Verified Lighthouse scores.
- Production-grade security certification.

The public pricing page displays Free, Pro, and Team plans, but Pro and Team are marked as coming soon. No billing routes or payment models were identified.

---

## 4. Implemented Features

### 4.1 Authentication and account management

| Feature | Implementation | Status |
|---|---|---|
| Registration | Validates name, email, password, creates user and session | Implemented |
| Login | Verifies password and creates a session | Implemented |
| Logout | Revokes the session associated with the refresh token and clears cookies | Implemented |
| Current user | Retrieves authenticated user through `/auth/me` | Implemented |
| Authentication initialization | Calls `getMe` when the application mounts | Implemented |
| Token refresh | Uses refresh cookie and stored session hash | Implemented with rotation limitation |
| Forgot password | Generates reset token and requests email delivery | Implemented |
| Reset password | Validates token expiry, updates password, revokes sessions | Implemented |
| Change password | Requires current password, updates hash, revokes sessions | Implemented |
| Session listing | No endpoint or UI identified | Missing |
| Individual remote session revocation | No endpoint or UI identified | Missing |

**Frontend**

- `client/src/pages/auth/Register.jsx`
- `client/src/pages/auth/Login.jsx`
- `client/src/pages/auth/ForgotPassword.jsx`
- `client/src/pages/auth/ResetPassword.jsx`
- `client/src/features/auth/components/AuthInitializer.jsx`
- `client/src/routes/ProtectedRoute.jsx`
- `client/src/features/user/components/ChangePasswordDialog.jsx`

**Backend**

- `server/src/routes/auth.routes.js`
- `server/src/routes/user.routes.js`
- `server/src/controllers/auth.controller.js`
- `server/src/services/auth.service.js`
- `server/src/models/user.model.js`
- `server/src/models/session.model.js`

Registration signs the user in immediately. Login and registration responses set access and refresh cookies and return user data.

The frontend stores user identity and authentication flags in Redux. JWTs are not stored in Redux or browser local storage by the inspected authentication code.

Password requirements for registration, reset, and change are 8–64 characters with at least one uppercase letter, lowercase letter, digit, and special character.

### 4.2 Workspaces

| Feature | Business behavior |
|---|---|
| Create workspace | Creates a private workspace, owner membership, and activity in a transaction |
| List workspaces | Returns workspaces associated with the current user’s memberships |
| Workspace details | Requires membership |
| Workspace overview | Returns counts, five recent active projects, and five recent activities |
| Update workspace | Owner only, supports name, description, and logo URL |
| Delete workspace | Owner only, deletes related project/task/comment data and memberships |
| Workspace settings | Owner can edit general settings, manage logo, transfer ownership, or delete |
| Leave workspace | Admins and members can leave |
| Transfer ownership | Owner assigns another member as owner and becomes admin |
| Workspace logo | Owner can upload or remove processed Cloudinary image |

Workspace names are 3–100 characters. Descriptions are limited to 500 characters. A globally unique slug is generated using `slugify` with `lower`, `strict`, and `trim`.

Workspace visibility currently supports only `private`.

Renaming regenerates the slug and checks for conflicts. A rename producing the same slug can be rejected because the lookup does not exclude the current workspace.

**Frontend evidence**

- `client/src/pages/user/Dashboard.jsx`
- `client/src/pages/user/Workspace.jsx`
- `client/src/pages/user/WorkspaceSettings.jsx`
- `client/src/features/workspace/components/CreateWorkspaceDialog.jsx`
- `client/src/features/workspace/components/GeneralSection.jsx`
- `client/src/features/workspace/components/TransferOwnership.jsx`
- `client/src/features/workspace/components/DeleteWorkspaceDialog.jsx`

**Backend evidence**

- `server/src/services/workspace.service.js`
- `server/src/repositories/workspace.repository.js`
- `server/src/models/workspace.model.js`
- `server/src/models/workspace-member.model.js`

### 4.3 Membership and invitations

The system supports three workspace roles.

| Operation | Owner | Admin | Member |
|---|---|---|---|
| View workspace | Yes | Yes | Yes |
| View members | Yes | Yes | Yes |
| Invite users | Yes | No | No |
| Change member roles | Yes | No | No |
| Remove members | Yes | Members only | No |
| Remove owner | No | No | No |
| Transfer ownership | Yes | No | No |
| Leave workspace | No | Yes | Yes |
| Delete workspace | Yes | No | No |
| Manage workspace logo | Yes | No | No |

#### Invitation workflow

1. The owner enters an email and selects `admin` or `member`.
2. The backend checks workspace existence and owner membership.
3. The target email must belong to an existing registered user.
4. Self-invites, existing members, and duplicate pending invitations are rejected.
5. A `WorkspaceInvitation` document is created.
6. An activity and `workspace.invited` notification are created in the transaction.
7. The recipient can accept or decline through the notification interface.
8. Acceptance creates a membership with the invited role.
9. Rejection changes the invitation status to `rejected`.

Invitations expire after seven days.

`server/src/jobs/expireWorkspaceInvitations.job.js` schedules expiration processing every 15 minutes. Acceptance and rejection also check expiration immediately.

**Delivery mechanism**

Invitations are delivered through **in-app notifications**. The invitation service does not send email.

The recipient must already have an account. There is no public invitation-link registration flow.

**Supported invitation states**

- `pending`
- `accepted`
- `rejected`
- `expired`

**Limitations**

- No cancellation endpoint was registered.
- `GET /api/v1/workspaces/invitations` is shadowed by the earlier `GET /:workspaceId` route. The string `invitations` is treated as a workspace ID and fails validation.
- The frontend uses notifications for acceptance and rejection, so the shadowed listing endpoint is not required by the inspected notification workflow.
- Ownership transfer changes membership roles but does not update the workspace document’s `owner` field.

**Evidence**

- `server/src/routes/workspace.routes.js`
- `server/src/services/workspace.service.js`
- `server/src/repositories/workspace-invitation.repository.js`
- `server/src/models/workspace-invitation.model.js`
- `client/src/hooks/useNotificationActions.jsx`
- `client/src/features/workspace/components/InviteMemberDialog.jsx`
- `client/src/features/notification/components/NotificationItem.jsx`

### 4.4 Projects

Projects belong to a workspace.

| Feature | Behavior |
|---|---|
| Create | Any workspace member can create a project |
| List | Members can list workspace projects |
| Details | Members can retrieve project details |
| Update | Owner or admin, active projects only |
| Archive | Owner or admin |
| Restore | Owner or admin |
| Delete | Owner or admin, removes associated tasks and comments |
| Search | Case-insensitive name matching in project lists |
| Pagination | Page-based results |
| Visual customization | Optional color and icon |

#### Project fields

- `name` — 3–100 characters.
- `description` — up to 500 characters.
- `color` — `blue`, `green`, `yellow`, `orange`, `red`, `purple`, `pink`, `cyan`.
- `icon` — `folder-kanban`, `layout-dashboard`, `check-square`, `code`, `rocket`, `briefcase`, `shopping-bag`, `calendar`, `users`, `message-square`, `bar-chart`, `globe`, `smartphone`.
- `archivedAt` — timestamp or `null`.

Project names are unique within a workspace through a compound unique index.

#### Archiving

Archiving sets `archivedAt`. Restoring sets it to `null`.

Archived projects remain readable. The backend rejects task creation, updates, deletion, reordering, and comment mutations within archived projects.

Project deletion remains available to authorized owners and admins even when archived.

#### Deletion

Project deletion uses a MongoDB transaction to:

1. Find project task IDs.
2. Delete comments associated with those tasks.
3. Delete the tasks.
4. Delete the project.
5. Create a `project.deleted` activity.

Activity records preserve context for deleted projects.

**Evidence**

- `server/src/services/project.service.js`
- `server/src/repositories/project.repository.js`
- `server/src/models/project.model.js`
- `client/src/pages/user/Projects.jsx`
- `client/src/pages/user/ProjectDetailPage.jsx`
- `client/src/features/project/components/ProjectDialog.jsx`

### 4.5 Task management

Taskflow supports tasks within projects and a workspace-wide task view.

#### Supported task fields

| Field | Rules |
|---|---|
| `title` | Required, 3–200 characters |
| `description` | Optional, up to 5,000 characters |
| `status` | `todo`, `in_progress`, `in_review`, `done` |
| `priority` | `low`, `medium`, `high`, `urgent` |
| `assignee` | Workspace member user ID or `null` |
| `dueDate` | Date or `null` |
| `position` | Numeric ordering value |
| `project` | Required project reference |
| `createdBy` | Required user reference |

Defaults are `todo` for status and `medium` for priority.

#### Supported operations

- Create a task.
- View task details.
- Update title and description.
- Change status and priority.
- Assign a workspace member.
- Set a due date.
- Delete a task.
- Reorder tasks in a project.
- Search and filter task lists.
- Browse tasks across a workspace.

Any workspace member can manage tasks in active projects. Assignees must belong to the project’s workspace.

#### Task filters

| Parameter | Supported values |
|---|---|
| `status` | `todo`, `in_progress`, `in_review`, `done` |
| `priority` | `low`, `medium`, `high`, `urgent` |
| `assignee` | User ID or `unassigned` |
| `search` | String, maximum 100 characters |
| `projectId` | Workspace task endpoint only, valid project ID |
| `sortBy` | `position`, `createdAt`, `dueDate`, `priority`, `title` |
| `sortOrder` | `asc`, `desc` |
| `page` | Integer ≥ 1 |
| `limit` | Integer 1–100 |

Project task listing defaults to `position` ascending.

Workspace task listing defaults to `createdAt` descending.

Both API endpoints default to 20 results per page. The task pages request 50 at a time and support loading additional pages.

**Sorting limitation** — The repository sorts the stored `priority` string directly. It does not define a numeric priority rank, so alphabetical ordering can differ from business priority order.

#### Task ordering

The implementation uses sparse numeric positions.

- New tasks receive the current last position plus `1000`.
- The first task receives position `1000`.
- Moving a task before another task uses the midpoint between neighboring positions.
- Moving before the first task uses half the target position.
- Moving to the end uses the last remaining position plus `1000`.

The client sends the moved task ID in the URL and `beforeTaskId` in the request body.

```json
{
  "beforeTaskId": "<task-id>"
}
```

A `null` value moves the task to the end.

The frontend uses dnd-kit pointer and keyboard sensors. It updates the local list immediately, calls the position endpoint, and restores the previous list if the request fails.

Reordering is enabled only when:

- No search filter is active.
- No status filter is active.
- No priority filter is active.
- No assignee filter is active.
- Sorting is `position` ascending.

**Important limitations**

- The UI is a sortable vertical list.
- Changing status uses task editing, not dragging between status columns.
- No position normalization or rebalance routine was identified.
- Concurrent moves or creates can produce duplicate positions.
- The position index is not unique.
- Repeated midpoint insertion can eventually reduce floating-point precision.
- The task form converts empty description, assignee, and due date values to `undefined`. Clearing existing values through that form may therefore fail to persist, even though the API accepts `null` for assignee and due date.

**Evidence**

- `client/src/features/project/components/ProjectTasks.jsx`
- `client/src/features/task/components/SortableTaskRow.jsx`
- `client/src/features/task/components/TaskDialog.jsx`
- `client/src/pages/user/WorkspaceTasksPage.jsx`
- `client/src/pages/user/ProjectDetailPage.jsx`
- `server/src/services/task.service.js`
- `server/src/repositories/task.repository.js`
- `server/src/validators/task/`

### 4.6 Comments

Task comments support:

- Creating a comment.
- Viewing paginated comments.
- Retrieving a specific comment.
- Editing an authored comment.
- Deleting an authored comment.
- Deleting comments as a workspace owner or admin.

Comment content is trimmed and must contain 1–2,000 characters.

All operations require membership in the task’s workspace. Editing is restricted to the author. Owners and admins may delete other members’ comments.

Archived projects permit reading comments but reject comment creation, editing, and deletion.

Comments are ordered by `createdAt` descending, then `_id` descending.

The comments endpoint accepts `commentId` to locate the page containing a particular comment. The frontend can scroll to and temporarily highlight a search-result comment.

**Evidence**

- `server/src/services/comment.service.js`
- `server/src/repositories/comment.repository.js`
- `server/src/models/comment.model.js`
- `client/src/features/comment/components/CommentSection.jsx`
- `client/src/features/comment/components/CommentDropdown.jsx`
- `client/src/pages/user/TaskDetailPage.jsx`

### 4.7 Activity feed

Workspace activities record actions performed on shared resources.

Supported action values include:

| Resource | Actions |
|---|---|
| Workspace | `workspace.created`, `workspace.updated`, `workspace.logo_updated`, `workspace.logo_removed`, `workspace.ownership_transferred` |
| Project | `project.created`, `project.updated`, `project.deleted`, `project.archived`, `project.restored` |
| Task | `task.created`, `task.updated`, `task.deleted`, `task.assigned`, `task.status_changed`, `task.reordered` |
| Comment | `comment.created`, `comment.updated`, `comment.deleted` |
| Membership | `member.invited`, `member.joined`, `member.invitation_rejected`, `member.role_changed`, `member.removed`, `member.left` |

Activities contain:

- Workspace reference.
- Actor user reference.
- Action.
- Entity type.
- Entity ID.
- Action-specific metadata.
- Timestamps.

Task updates can generate multiple activities when status, assignment, and other fields change together.

Activity descriptions are generated in `client/src/utils/activity.utils.js`. Navigation links use metadata such as project IDs and task IDs.

Deleted resources may have no useful destination. Comment activity links generally open the task page rather than a specific comment.

**Evidence**

- `server/src/models/activity.model.js`
- `server/src/services/activity.service.js`
- `server/src/repositories/activity.repository.js`
- `client/src/pages/user/Activity.jsx`
- `client/src/utils/activity.utils.js`

### 4.8 Notifications

Notifications are stored in MongoDB and retrieved through the API.

| Type | Trigger |
|---|---|
| `task.assigned` | A task is assigned to another user |
| `workspace.invited` | An existing user is invited |
| `workspace.logo_updated` | Workspace logo is changed |
| `workspace.logo_removed` | Workspace logo is removed |
| `member.role_changed` | Role changes or ownership transfer |
| `member.removed` | A member is removed |

The interface supports:

- Notification dropdown.
- Notification page.
- Unread count.
- All/unread filtering.
- Pagination.
- Mark individual notification as read.
- Mark all notifications as read.
- Delete notifications.
- Accept or decline workspace invitations.
- Navigate to relevant workspaces, tasks, or member pages.

An invitation notification is enriched with the current invitation status. Expired invitations can be presented as expired before the cron job updates their database status.

Only the recipient may retrieve, mark, or delete an individual notification.

Marking an already-read notification returns `409`.

**Limitations**

No WebSocket, server-sent events, or explicit notification polling was identified. New notifications become visible when the relevant query is fetched or refetched.

Some workspace mutations do not invalidate the `Notification` cache tag, so notifications can remain stale in an already-open client.

**Evidence**

- `server/src/services/notification.services.js`
- `server/src/repositories/notification.repository.js`
- `server/src/models/notification.model.js`
- `client/src/features/notification/notificationApi.js`
- `client/src/components/layout/NotificationMenu.jsx`
- `client/src/pages/user/Notification.jsx`
- `client/src/utils/notification.utils.js`

### 4.9 Global search

Global search is available from the authenticated navigation, including a `Ctrl+K` or `Cmd+K` shortcut.

It searches:

- Workspace names.
- Project names and descriptions.
- Task titles and descriptions.
- Member names and email addresses.
- Comment content.

The backend first determines the user’s accessible workspaces. Search queries are scoped to those workspace IDs.

The frontend requires 2–100 characters and debounces input by 400 ms.

Each resource type is limited to five results. Member results are grouped by user and include accessible memberships.

#### Ranking

Repository aggregation pipelines use case-insensitive regular expressions and computed relevance scores.

- Exact matches rank highest.
- Prefix matches rank next.
- Other substring matches rank lower.
- Project and task description matches receive lower scores than title/name matches.
- Comment matches use exact, prefix, and substring scores.

Secondary sorting varies by resource, using names, timestamps, or IDs.

Search results navigate to corresponding workspace, project, task, member, or comment locations.

**Limitations**

- Search is regex-based, without a dedicated search engine.
- Unanchored case-insensitive matching and aggregation lookups may become expensive at scale.
- Search results can include archived projects because the search pipelines do not consistently exclude them.

**Evidence**

- `server/src/services/search.service.js`
- `server/src/repositories/project.repository.js`
- `server/src/repositories/task.repository.js`
- `server/src/repositories/comment.repository.js`
- `server/src/repositories/workspace-member.repository.js`
- `client/src/components/layout/GlobalSearchDialog.jsx`
- `client/src/constants/search.constants.js`

### 4.10 User profiles and images

Users can:

- View profile name, email, avatar, and account creation date.
- Update name and email.
- Upload an avatar.
- Crop and zoom an image before upload.
- Remove an avatar.
- Change their password through account settings.

Profile name is 2–50 characters. Email is validated and normalized to lowercase.

#### Image restrictions

| Property | Implementation |
|---|---|
| Accepted formats | JPEG, PNG, WebP |
| Maximum upload size | 2 MiB |
| Maximum files | One |
| Input pixel limit | 16,000,000 |
| Output dimensions | 512 × 512 |
| Output format | WebP |
| Compression | Sharp WebP quality 82, effort 4 |
| Storage | Cloudinary |
| Upload handling | Multer memory storage |

The server checks MIME type and file signatures, then decodes and processes the image with Sharp.

The frontend crop dialog uses `react-easy-crop`. The crop utility creates a JPEG blob from a browser canvas before upload.

Cloudinary returns a secure URL and public ID. The database stores both. Existing images are deleted after successful replacement on a best-effort basis.

Workspace logos share the image processing pipeline. The Cloudinary helper defaults to the folder `taskflow/avatars`, including when used for workspace logos.

**Known response issue**

`server/src/controllers/user.controller.js` constructs the avatar removal response as:

```js
new ApiResponse(200, updatedUser, "Avatar removed successfully.")
```

`ApiResponse` expects `(data, message)`. The resulting `data` is `200`, while the user object becomes `message`.

`client/src/features/user/components/RemoveAvatarDialog.jsx` treats `response.data` as the updated user. This can corrupt the frontend authentication state after successful removal.

**Evidence**

- `server/src/services/user.service.js`
- `server/src/services/image-processing.service.js`
- `server/src/services/cloudinary.service.js`
- `server/src/middlewares/upload.middleware.js`
- `client/src/pages/user/Profile.jsx`
- `client/src/features/user/components/AvatarCropDialog.jsx`
- `client/src/features/workspace/components/LogoCropDialog.jsx`

---

## 5. System Architecture

### 5.1 Overall architecture

```mermaid
flowchart LR
    U[User browser] --> C[React SPA]
    C --> R[React Router]
    C --> S[Redux Toolkit]
    S --> Q[RTK Query]
    Q --> V[Vercel /api rewrite]
    V --> E[Express API on Render]
    E --> M[Middleware]
    M --> H[Controllers]
    H --> B[Services]
    B --> P[Repositories]
    P --> O[Mongoose]
    O --> D[(MongoDB)]
    B --> CL[Cloudinary]
    B --> RE[Resend]
    J[Invitation cron job] --> B
```

The Vercel rewrite is defined in the repository. Actual production service configuration and database hosting were not independently verified.

### 5.2 Backend responsibilities

| Layer | Responsibility | Example |
|---|---|---|
| Routes | Register HTTP methods, paths, middleware | `server/src/routes/task.routes.js` |
| Middleware | Authentication, validation, upload handling | `protect.middleware.js` |
| Controllers | Extract request inputs and format responses | `task.controller.js` |
| Services | Business rules, permissions, transactions | `task.service.js` |
| Repositories | Database queries and aggregation | `task.repository.js` |
| Models | Schema types, indexes, hooks, methods | `task.model.js` |
| Utilities | Error and response conventions | `api-error.utils.js`, `api-response.utils.js` |

The separation is implemented through module composition. There is no dependency injection container or formal domain framework.

### 5.3 Request lifecycle

A typical task update follows this path:

1. React calls the `updateTask` RTK Query mutation.
2. `fetchBaseQuery` sends a credentialed PATCH request.
3. Express processes security, parsing, cookie, and rate-limit middleware.
4. `protect` verifies the access JWT and retrieves the user.
5. Zod validates the task ID and request body.
6. The controller passes the user ID, task ID, and validated body to the service.
7. The service loads the task and project.
8. The service checks project archive state and workspace membership.
9. Assignee membership is checked when applicable.
10. A transaction updates the task and creates applicable activities and notifications.
11. The controller returns an `ApiResponse`.
12. RTK Query invalidates relevant tags and refetches subscribed queries.

### 5.4 Authorization and role checks

```mermaid
flowchart TD
    A[Incoming protected request] --> B{Valid access cookie?}
    B -- No --> C[401 Unauthorized]
    B -- Yes --> D[Find user]
    D --> E{User exists?}
    E -- No --> C
    E -- Yes --> F[Validate request]
    F --> G[Load target resource]
    G --> H{Resource exists?}
    H -- No --> I[404 or validation error]
    H -- Yes --> J[Resolve workspace]
    J --> K{Membership exists?}
    K -- No --> L[403 Forbidden]
    K -- Yes --> M{Operation permitted?}
    M -- No --> L
    M -- Yes --> N[Execute service operation]
    N --> O[Repository and database]
```

Authorization is primarily implemented in services.

For task access, the service follows:

`Task → Project → Workspace → WorkspaceMember`

For comment access:

`Comment → Task → Project → Workspace → WorkspaceMember`

The API does not rely on frontend role checks for authorization.

### 5.5 Workspace, project, and task relationships

```mermaid
flowchart TD
    U[User] --> WM[Workspace membership]
    WM --> W[Workspace]
    W --> P1[Project]
    W --> P2[Project]
    P1 --> T1[Task]
    P1 --> T2[Task]
    P2 --> T3[Task]
    T1 --> C1[Comments]
    W --> A[Activities]
    W --> N[Notifications]
    W --> I[Invitations]
    U --> S[Sessions]
```

MongoDB references connect documents. The database does not automatically enforce these relationships through foreign keys.

### 5.6 Task creation and update

```mermaid
sequenceDiagram
    participant UI as React
    participant API as Express
    participant S as Task service
    participant R as Repositories
    participant DB as MongoDB

    UI->>API: POST /projects/:projectId/tasks
    API->>API: Authenticate and validate
    API->>S: createTask(userId, projectId, data)
    S->>R: Find project and membership
    R->>DB: Read documents
    DB-->>R: Project and membership
    S->>S: Check archive state and assignee
    S->>DB: Start transaction
    S->>R: Find last position and create task
    S->>R: Create activity
    opt Assigned to another user
        S->>R: Create notification
    end
    S->>DB: Commit transaction
    S-->>API: Task
    API-->>UI: 201 Created
    UI->>UI: Invalidate task and activity caches
```

Task updates follow the same authorization chain. The service compares old and new values and generates separate activity events for status changes, assignment changes, and other updates.

### 5.7 Image upload lifecycle

```mermaid
sequenceDiagram
    participant UI as Browser
    participant API as Express
    participant IMG as Sharp service
    participant CL as Cloudinary
    participant DB as MongoDB

    UI->>UI: Crop image
    UI->>API: Multipart PATCH
    API->>API: Authenticate and validate upload
    API->>IMG: Detect and process image
    IMG-->>API: 512x512 WebP
    API->>CL: Upload image
    CL-->>API: Secure URL and public ID
    API->>DB: Store image reference
    alt Database update fails
        API->>CL: Attempt new image cleanup
    else Update succeeds
        API->>CL: Attempt previous image cleanup
    end
    API-->>UI: Updated resource
```

Workspace logo changes also create activity records and notify other workspace members.

### 5.8 Notification lifecycle

A service creates a notification with recipient, actor, workspace, type, entity information, and metadata.

The frontend queries notifications and uses type-specific utility functions to construct descriptions and navigation links.

Invitations are acted on through dedicated accept/reject endpoints. Other notifications can navigate to resource pages.

### 5.9 Search lifecycle

```mermaid
flowchart TD
    A[Search input] --> B[400 ms debounce]
    B --> C[Validate length 2-100]
    C --> D[GET /api/v1/search]
    D --> E[Authenticate]
    E --> F[Find user memberships]
    F --> G[Accessible workspace IDs]
    G --> H[Parallel resource searches]
    H --> I[Rank and limit results]
    I --> J[Grouped response]
    J --> K[Search dialog]
```

The backend uses `Promise.all` for the five search categories.

### 5.10 Transaction boundaries

Transactions are used for operations including:

- Workspace creation and update.
- Workspace deletion.
- Invitation creation, acceptance, and rejection.
- Membership role changes and removal.
- Workspace departure and ownership transfer.
- Project creation, updates, archiving, restoration, and deletion.
- Task creation, updates, deletion, and reordering.
- Comment creation, editing, and deletion.
- Password reset and password change.
- Workspace logo database updates and related activity creation.

MongoDB multi-document transactions require a compatible deployment, such as a replica set. A standalone MongoDB instance is insufficient for these transaction paths.

External Cloudinary operations cannot participate in MongoDB transactions. The application uses compensating cleanup where implemented.

---

## 6. Project Structure

### Repository root

```text
project-management-saas/
├── client/
├── server/
├── docs/
│   └── ARCHITECTURE.md
├── .gitignore
├── LICENSE
└── README.md
```

### Frontend

```text
client/
├── public/
│   ├── og-image.png
│   ├── robots.txt
│   ├── sitemap.xml
│   └── taskflow-favicon.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   ├── feedback/
│   │   │   ├── empty/
│   │   │   ├── error/
│   │   │   └── loading/
│   │   ├── landing/
│   │   ├── layout/
│   │   ├── seo/
│   │   ├── shared/
│   │   └── ui/
│   ├── constants/
│   ├── features/
│   │   ├── auth/
│   │   ├── comment/
│   │   ├── notification/
│   │   ├── project/
│   │   ├── search/
│   │   ├── task/
│   │   ├── user/
│   │   └── workspace/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   │   ├── auth/
│   │   ├── public/
│   │   └── user/
│   ├── redux/
│   │   ├── api/
│   │   │   └── apiSlice.js
│   │   └── store/
│   │       └── store.js
│   ├── routes/
│   │   ├── ProtectedRoute.jsx
│   │   ├── Router.jsx
│   │   └── ScrollToTop.jsx
│   ├── utils/
│   ├── validations/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── components.json
├── eslint.config.js
├── index.html
├── jsconfig.json
├── package.json
├── package-lock.json
├── vercel.json
└── vite.config.js
```

### Backend

```text
server/
├── src/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── env.js
│   │   └── resend.js
│   ├── constants/
│   │   ├── cookieOptions.js
│   │   └── regex.js
│   ├── controllers/
│   │   ├── activity.controller.js
│   │   ├── auth.controller.js
│   │   ├── comment.controller.js
│   │   ├── notification.controller.js
│   │   ├── project.controller.js
│   │   ├── search.controller.js
│   │   ├── task.controller.js
│   │   ├── user.controller.js
│   │   └── workspace.controller.js
│   ├── database/
│   │   └── connectDB.js
│   ├── jobs/
│   │   └── expireWorkspaceInvitations.job.js
│   ├── middlewares/
│   │   ├── error-handler.middleware.js
│   │   ├── protect.middleware.js
│   │   ├── rate-limiter.middleware..js
│   │   ├── upload.middleware.js
│   │   └── validate.middleware.js
│   ├── models/
│   │   ├── activity.model.js
│   │   ├── comment.model.js
│   │   ├── notification.model.js
│   │   ├── project.model.js
│   │   ├── session.model.js
│   │   ├── task.model.js
│   │   ├── user.model.js
│   │   ├── workspace-invitation.model.js
│   │   ├── workspace-member.model.js
│   │   └── workspace.model.js
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── templates/
│   │   └── resetPasswordEmail.js
│   ├── utils/
│   │   ├── api-error.utils.js
│   │   ├── api-response.utils.js
│   │   ├── async-handler.utils.js
│   │   └── hash-refresh-token.utils.js
│   ├── validators/
│   │   ├── activity/
│   │   ├── auth/
│   │   ├── comment/
│   │   ├── notification/
│   │   ├── project/
│   │   ├── search/
│   │   ├── task/
│   │   ├── user/
│   │   └── workspace/
│   ├── app.js
│   └── server.js
├── eslint.config.js
├── package.json
└── package-lock.json
```

### Architectural boundaries

- `client/src/features/` groups API definitions and UI components by domain.
- `client/src/pages/` contains route-level screens.
- `client/src/components/ui/` contains reusable primitives.
- `server/src/routes/` defines the public HTTP interface.
- `server/src/services/` contains business rules.
- `server/src/repositories/` contains persistence operations.
- `server/src/models/` defines document schemas and indexes.
- `server/src/validators/` defines request contracts.

### Frontend routes

| Path | Screen |
|---|---|
| `/` | Public landing page |
| `/auth/register` | Registration |
| `/auth/login` | Login |
| `/auth/forgot-password` | Password recovery request |
| `/auth/reset-password/:token` | Password reset |
| `/dashboard` | Workspace dashboard |
| `/dashboard/notifications` | Notifications |
| `/dashboard/profile` | Profile |
| `/dashboard/settings` | Account settings |
| `/dashboard/workspaces/:workspaceId` | Workspace overview |
| `/dashboard/workspaces/:workspaceId/projects` | Project list |
| `/dashboard/workspaces/:workspaceId/projects/:projectId` | Project details and task list |
| `/dashboard/workspaces/:workspaceId/projects/:projectId/tasks/:taskId` | Task details and comments |
| `/dashboard/workspaces/:workspaceId/tasks` | Workspace-wide tasks |
| `/dashboard/workspaces/:workspaceId/activity` | Activity feed |
| `/dashboard/workspaces/:workspaceId/members` | Members |
| `/dashboard/workspaces/:workspaceId/settings` | Workspace settings |
| `*` | Not-found page |

**Evidence** — `client/src/routes/Router.jsx`.

---

## 7. API Reference

### Base path

All application endpoints are mounted under:

```text
/api/v1
```

The API uses JSON except for image uploads, which use multipart form data.

### Response conventions

Successful responses generally use:

```json
{
  "success": true,
  "message": "Project retrieved successfully.",
  "data": {}
}
```

Errors generally use:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "field": "Validation message"
  }
}
```

Development responses can include a stack trace.

Most successful reads and updates return `200`. Creation endpoints commonly return `201`.

### Authentication

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| POST | `/api/v1/auth/register` | Create account and session | No | Public |
| POST | `/api/v1/auth/login` | Authenticate and create session | No | Public |
| POST | `/api/v1/auth/refresh-token` | Refresh access and refresh cookies | Refresh cookie | Valid active session |
| GET | `/api/v1/auth/me` | Retrieve current user | Access cookie | Authenticated user |
| POST | `/api/v1/auth/logout` | Revoke refresh session and clear cookies | No `protect` middleware | Revokes valid supplied refresh session |
| POST | `/api/v1/auth/forgot-password` | Request password-reset email | No | Public |
| POST | `/api/v1/auth/reset-password` | Reset password | No access cookie | Valid reset token |

#### Request bodies

**Register**

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "ExamplePassword123!"
}
```

- Name 2–50 characters.
- Valid email, trimmed and lowercased.
- Password 8–64 characters with the required character classes.
- Duplicate email returns `409`.

**Login**

```json
{
  "email": "user@example.com",
  "password": "ExamplePassword123!"
}
```

Invalid credentials return `401`.

**Forgot password**

```json
{
  "email": "user@example.com"
}
```

The service returns without sending an email when the account does not exist. The controller uses a generic success message.

**Reset password**

```json
{
  "token": "<reset-token>",
  "password": "NewExamplePassword123!"
}
```

The reset token must be nonempty and match an unexpired stored hash. Invalid or expired tokens return `400`.

**Evidence** — `server/src/routes/auth.routes.js`, `server/src/controllers/auth.controller.js`, `server/src/validators/auth/`.

### Users and profiles

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| PATCH | `/api/v1/users/me` | Update profile name or email | Yes | Current user |
| PATCH | `/api/v1/users/avatar` | Upload avatar | Yes | Current user |
| DELETE | `/api/v1/users/avatar` | Remove avatar | Yes | Current user |
| PATCH | `/api/v1/users/change-password` | Change password | Yes | Current user with valid old password |

**Profile body**

```json
{
  "name": "Updated Name",
  "email": "updated@example.com"
}
```

At least one field is required. Unknown fields are rejected.

**Avatar upload**

- Multipart field — `avatar`.
- JPEG, PNG, or WebP.
- Maximum 2 MiB.

**Change password**

```json
{
  "oldPassword": "<current-password>",
  "newPassword": "<new-password>"
}
```

The new password must differ from the old password and satisfy the password policy.

**Response caveat** — Avatar deletion uses an incorrect `ApiResponse` argument order. Password change also supplies an unusual numeric `data` value.

**Evidence** — `server/src/routes/user.routes.js`, `server/src/controllers/user.controller.js`, `server/src/services/user.service.js`.

### Workspaces

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| POST | `/api/v1/workspaces` | Create workspace | Yes | Authenticated user |
| GET | `/api/v1/workspaces` | List current user’s workspaces | Yes | Current user |
| GET | `/api/v1/workspaces/:workspaceId` | Retrieve workspace | Yes | Member |
| PATCH | `/api/v1/workspaces/:workspaceId` | Update workspace | Yes | Owner |
| DELETE | `/api/v1/workspaces/:workspaceId` | Delete workspace | Yes | Owner |
| GET | `/api/v1/workspaces/:workspaceId/overview` | Retrieve counts and recent data | Yes | Member |
| GET | `/api/v1/workspaces/:workspaceId/membership` | Retrieve current membership | Yes | Member |
| DELETE | `/api/v1/workspaces/:workspaceId/leave` | Leave workspace | Yes | Admin or member |
| PATCH | `/api/v1/workspaces/:workspaceId/transfer-ownership` | Transfer owner role | Yes | Owner |
| PATCH | `/api/v1/workspaces/:workspaceId/logo` | Upload workspace logo | Yes | Owner |
| DELETE | `/api/v1/workspaces/:workspaceId/logo` | Remove workspace logo | Yes | Owner |

**Create body**

```json
{
  "name": "Product Team",
  "description": "Workspace for product development"
}
```

`name` is required and 3–100 characters. `description` is optional and at most 500 characters.

**Update body**

Supports `name`, `description`, and `logo`. At least one field is required.

`logo` accepts a URL through the general update schema. This bypasses the dedicated image-processing path.

**Transfer ownership body**

```json
{
  "memberId": "<workspace-member-id>"
}
```

The target must belong to the same workspace and cannot already be the owner.

**Logo upload**

Multipart field — `logo`. The image restrictions match avatar uploads.

**Evidence** — `server/src/routes/workspace.routes.js`, `server/src/services/workspace.service.js`, `server/src/validators/workspace/`.

### Workspace members and invitations

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| POST | `/api/v1/workspaces/:workspaceId/invite` | Create invitation | Yes | Owner |
| GET | `/api/v1/workspaces/invitations` | List pending invitations | Yes | Intended current user, route shadowed |
| POST | `/api/v1/workspaces/invitations/:invitationId/accept` | Accept invitation | Yes | Invited email owner |
| POST | `/api/v1/workspaces/invitations/:invitationId/reject` | Reject invitation | Yes | Invited email owner |
| GET | `/api/v1/workspaces/:workspaceId/members` | List workspace members | Yes | Member |
| PATCH | `/api/v1/workspaces/:workspaceId/members/:memberId` | Change member role | Yes | Owner |
| DELETE | `/api/v1/workspaces/:workspaceId/members/:memberId` | Remove member | Yes | Owner or eligible admin |

**Invite body**

```json
{
  "email": "member@example.com",
  "role": "member"
}
```

Allowed roles are `admin` and `member`. Default is `member`.

**Member listing query**

- `page` — default 1.
- `limit` — default 20, maximum 100.
- `search` — maximum 100 characters.

**Role update body**

```json
{
  "role": "admin"
}
```

Allowed values are `admin` and `member`. The schema defaults a missing role to `member`.

**Invitation status behavior**

- `404` — invitation or relevant resource does not exist.
- `403` — invitation belongs to another email.
- `409` — already processed or conflicting membership.
- `410` — expired invitation.

The invitation listing route is registered after `GET /:workspaceId`, causing the routing conflict described earlier.

No cancellation endpoint exists.

### Projects

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| POST | `/api/v1/workspaces/:workspaceId/projects` | Create project | Yes | Member |
| GET | `/api/v1/workspaces/:workspaceId/projects` | List projects | Yes | Member |
| GET | `/api/v1/projects/:projectId` | Retrieve project | Yes | Member |
| PATCH | `/api/v1/projects/:projectId` | Update active project | Yes | Owner or admin |
| DELETE | `/api/v1/projects/:projectId` | Delete project and descendants | Yes | Owner or admin |
| PATCH | `/api/v1/projects/:projectId/archive` | Archive project | Yes | Owner or admin |
| PATCH | `/api/v1/projects/:projectId/restore` | Restore project | Yes | Owner or admin |

**Create body**

```json
{
  "name": "Platform Redesign",
  "description": "Improve the customer dashboard",
  "color": "blue",
  "icon": "layout-dashboard"
}
```

Only `name` is required.

**Update body**

Supports `name`, `description`, `color`, and `icon`. At least one field is required.

The update schema permits `null` for color and icon.

**List query**

- `page` — default 1.
- `limit` — default 20, maximum 100.
- `search` — name search, maximum 100 characters.
- `archived` — `"true"` or `"false"`, optional.

Omitting `archived` includes both active and archived projects. Results sort by `updatedAt` descending.

**Relevant errors**

- `403` — insufficient permissions or archived project update.
- `404` — missing workspace or project.
- `409` — duplicate project name or concurrent state change.
- `400` — no changes or invalid archive/restore state.

**Evidence** — `server/src/routes/project.routes.js`, `server/src/routes/workspace.routes.js`, `server/src/services/project.service.js`.

### Tasks

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| POST | `/api/v1/projects/:projectId/tasks` | Create task | Yes | Member of active project workspace |
| GET | `/api/v1/projects/:projectId/tasks` | List project tasks | Yes | Member |
| GET | `/api/v1/workspaces/:workspaceId/tasks` | List workspace tasks | Yes | Member |
| GET | `/api/v1/tasks/:taskId` | Retrieve task | Yes | Member |
| PATCH | `/api/v1/tasks/:taskId` | Update task | Yes | Member, active project |
| DELETE | `/api/v1/tasks/:taskId` | Delete task and comments | Yes | Member, active project |
| PATCH | `/api/v1/tasks/:taskId/position` | Reorder task | Yes | Member, active project |

**Create body**

```json
{
  "title": "Implement dashboard filters",
  "description": "Add status and priority filters",
  "status": "todo",
  "priority": "high",
  "assignee": "<user-id>",
  "dueDate": "2027-02-01"
}
```

Only `title` is required. An assignee must belong to the workspace.

**Update body**

Supports:

- `title`
- `description`
- `status`
- `priority`
- `assignee`, including `null`
- `dueDate`, including `null`
- `position`, number ≥ 0

At least one field is required. Unknown fields are rejected.

**Position body**

```json
{
  "beforeTaskId": null
}
```

`beforeTaskId` must be a valid ID or `null`. The target must belong to the same project.

**List query**

Project and workspace task endpoints support:

- `page`
- `limit`
- `status`
- `priority`
- `assignee`
- `search`
- `sortBy`
- `sortOrder`

The workspace endpoint additionally accepts `projectId`.

The complete enum values and defaults are documented in Section 4.

**Response behavior**

Lists return tasks and pagination metadata including `total`, `totalPages`, `hasNextPage`, and `hasPreviousPage`.

**Evidence** — `server/src/routes/task.routes.js`, `server/src/routes/project.routes.js`, `server/src/routes/workspace.routes.js`, `server/src/validators/task/`.

### Comments

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| POST | `/api/v1/tasks/:taskId/comments` | Create comment | Yes | Member, active project |
| GET | `/api/v1/tasks/:taskId/comments` | List task comments | Yes | Member |
| GET | `/api/v1/comments/:commentId` | Retrieve comment | Yes | Member |
| PATCH | `/api/v1/comments/:commentId` | Edit comment | Yes | Author, member, active project |
| DELETE | `/api/v1/comments/:commentId` | Delete comment | Yes | Author, owner, or admin in active project |

**Create/update body**

```json
{
  "content": "The implementation is ready for review."
}
```

Content is 1–2,000 characters after trimming.

**List query**

- `page` — default 1.
- `limit` — default 20, maximum 100.
- `commentId` — optional 24-character hexadecimal ID used to locate the comment’s page.

**Evidence** — `server/src/routes/comment.routes.js`, `server/src/routes/task.routes.js`, `server/src/services/comment.service.js`.

### Activities

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| GET | `/api/v1/workspaces/:workspaceId/activities` | Retrieve activity history | Yes | Member |

Query parameters:

- `page` — default 1.
- `limit` — default 20, maximum 100.

Results are sorted newest first and include populated actor names.

**Evidence** — `server/src/routes/workspace.routes.js`, `server/src/controllers/activity.controller.js`, `server/src/services/activity.service.js`.

### Notifications

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| GET | `/api/v1/notifications` | List notifications | Yes | Current recipient |
| PATCH | `/api/v1/notifications/read-all` | Mark all as read | Yes | Current recipient |
| GET | `/api/v1/notifications/:notificationId` | Retrieve notification | Yes | Recipient |
| PATCH | `/api/v1/notifications/:notificationId/read` | Mark as read | Yes | Recipient |
| DELETE | `/api/v1/notifications/:notificationId` | Delete notification | Yes | Recipient |

Query parameters:

- `page` — default 1.
- `limit` — default 20, maximum 100.
- `read` — optional `"true"` or `"false"`.

List responses contain `notifications`, `unreadCount`, `allCount`, and pagination information.

**Evidence** — `server/src/routes/notification.routes.js`, `server/src/services/notification.services.js`.

### Global search

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| GET | `/api/v1/search` | Search accessible workspace resources | Yes | Results scoped to memberships |

Required query parameter:

```text
q=dashboard
```

`q` is trimmed and must be 2–100 characters.

The response contains:

```json
{
  "workspaces": [],
  "projects": [],
  "tasks": [],
  "members": [],
  "comments": []
}
```

**Evidence** — `server/src/routes/search.routes.js`, `server/src/services/search.service.js`, `server/src/validators/search/search-validation.schema.js`.

### Operational endpoints

| Method | Endpoint | Description | Authentication | Authorization |
|---|---|---|---|---|
| GET | `/` | API running message | No | Public |
| GET | `/health` | Health response | No | Public |

The health endpoint returns:

```json
{
  "success": true,
  "message": "OK"
}
```

It does not perform an explicit database readiness check.

**Evidence** — `server/src/app.js`.

### Common status codes

| Code | Meaning |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 400 | Validation or invalid operation |
| 401 | Missing or invalid authentication |
| 403 | Insufficient access |
| 404 | Resource not found |
| 409 | Duplicate or conflicting state |
| 410 | Expired invitation |
| 413 | Upload exceeds limit |
| 429 | Global rate limit exceeded |
| 500 | Unexpected server error |
| 502 | Incomplete image upload result in specific service paths |

All endpoint behavior is source-verified. Runtime integration testing is **Not verified**.

---

## 8. Database Architecture

The backend defines ten Mongoose models.

### Entity relationship diagram

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    USER ||--o{ WORKSPACE_MEMBER : belongs
    WORKSPACE ||--o{ WORKSPACE_MEMBER : contains
    USER ||--o{ WORKSPACE : owns
    WORKSPACE ||--o{ WORKSPACE_INVITATION : has
    USER ||--o{ WORKSPACE_INVITATION : invites
    WORKSPACE ||--o{ PROJECT : contains
    USER ||--o{ PROJECT : creates
    PROJECT ||--o{ TASK : contains
    USER ||--o{ TASK : creates
    USER o|--o{ TASK : assigned
    TASK ||--o{ COMMENT : has
    USER ||--o{ COMMENT : authors
    WORKSPACE ||--o{ ACTIVITY : records
    USER ||--o{ ACTIVITY : performs
    WORKSPACE ||--o{ NOTIFICATION : relates
    USER ||--o{ NOTIFICATION : receives
```

`Activity.entityId` and `Notification.entityId` are generic ObjectIds paired with an entity-type string. They are not ordinary fixed Mongoose references.

### 8.1 User

**File** — `server/src/models/user.model.js`

| Field | Type | Rules |
|---|---|---|
| `name` | String | Required, trim, 2–50 characters |
| `email` | String | Required, unique, lowercase, trim |
| `password` | String | Required, excluded by default |
| `passwordResetToken` | String | Excluded by default |
| `passwordResetExpires` | Date | Excluded by default |
| `avatar` | String | Optional |
| `avatarPublicId` | String | Optional |

Options:

- Timestamps enabled.
- Version key disabled.

Methods:

- `comparePassword(password)`
- `generateAccessToken()`
- `generateRefreshToken(sessionId)`

A pre-save hook hashes modified passwords with bcrypt cost 10.

The unique email index is declared through the field definition.

### 8.2 Session

**File** — `server/src/models/session.model.js`

| Field | Type | Rules |
|---|---|---|
| `user` | ObjectId → User | Required, indexed |
| `refreshTokenHash` | String | Required |
| `expiresAt` | Date | Required |
| `revokedAt` | Date | Default `null` |
| `lastUsedAt` | Date | Default `Date.now` |

Indexes:

- `user`
- TTL index on `expiresAt` with `expireAfterSeconds: 0`

Timestamps are enabled.

Expired documents are removed asynchronously by MongoDB’s TTL mechanism. Refresh queries independently require `expiresAt` to be in the future.

### 8.3 Workspace

**File** — `server/src/models/workspace.model.js`

| Field | Type | Rules |
|---|---|---|
| `name` | String | Required, trim, 3–100 characters |
| `slug` | String | Required, unique, lowercase, trim |
| `description` | String | Trim, maximum 500 |
| `logo` | String | Optional |
| `logoPublicId` | String | Default `null` |
| `owner` | ObjectId → User | Required, indexed |
| `visibility` | String | Enum `private`, default `private`, required |

Timestamps enabled, version key disabled.

**Consistency concern** — Ownership transfer changes `WorkspaceMember.role` values but does not update this model’s `owner` reference.

### 8.4 WorkspaceMember

**File** — `server/src/models/workspace-member.model.js`

| Field | Type | Rules |
|---|---|---|
| `workspace` | ObjectId → Workspace | Required, indexed |
| `user` | ObjectId → User | Required, indexed |
| `role` | String | Required, `owner`, `admin`, `member`, default `member` |
| `invitedBy` | ObjectId → User | Default `null` |

Compound unique index:

```js
{ workspace: 1, user: 1 }
```

Timestamps enabled, version key disabled.

The membership document is the main source for workspace authorization.

### 8.5 WorkspaceInvitation

**File** — `server/src/models/workspace-invitation.model.js`

| Field | Type | Rules |
|---|---|---|
| `workspace` | ObjectId → Workspace | Required, indexed |
| `email` | String | Required, indexed, lowercase, trim |
| `role` | String | `admin`, `member`, default `member` |
| `invitedBy` | ObjectId → User | Required, indexed |
| `status` | String | `pending`, `accepted`, `rejected`, `expired`, default `pending` |
| `expiresAt` | Date | Default seven days after creation |

Partial unique index:

```js
{ workspace: 1, email: 1, status: 1 }
```

The uniqueness applies only when `status` is `pending`.

Timestamps enabled.

Expired invitations are retained with status `expired`. They are not TTL-deleted.

### 8.6 Project

**File** — `server/src/models/project.model.js`

| Field | Type | Rules |
|---|---|---|
| `workspace` | ObjectId → Workspace | Required, indexed |
| `name` | String | Required, trim, 3–100 |
| `description` | String | Trim, maximum 500 |
| `color` | String | Eight permitted color values |
| `icon` | String | Twelve permitted icon values |
| `archivedAt` | Date | Default `null` |
| `createdBy` | ObjectId → User | Required, indexed |

Compound unique index:

```js
{ workspace: 1, name: 1 }
```

Timestamps enabled.

The unique index is case-sensitive under the default MongoDB collation unless deployment configuration changes that behavior.

### 8.7 Task

**File** — `server/src/models/task.model.js`

| Field | Type | Rules |
|---|---|---|
| `project` | ObjectId → Project | Required |
| `title` | String | Required, trim, 3–200 |
| `description` | String | Trim, maximum 5,000 |
| `status` | String | `todo`, `in_progress`, `in_review`, `done`, default `todo` |
| `priority` | String | `low`, `medium`, `high`, `urgent`, default `medium` |
| `assignee` | ObjectId → User | Default `null` |
| `createdBy` | ObjectId → User | Required |
| `dueDate` | Date | Default `null` |
| `position` | Number | Required |

Indexes:

```js
{ project: 1, status: 1 }
{ project: 1, position: 1 }
{ project: 1, createdAt: -1 }
```

Timestamps enabled.

The position field is not unique and has no automatic normalization hook.

### 8.8 Comment

**File** — `server/src/models/comment.model.js`

| Field | Type | Rules |
|---|---|---|
| `task` | ObjectId → Task | Required, indexed |
| `user` | ObjectId → User | Required |
| `content` | String | Required, trim, 1–2,000 characters |

Timestamps enabled.

No compound comment pagination index was declared.

### 8.9 Activity

**File** — `server/src/models/activity.model.js`

| Field | Type | Rules |
|---|---|---|
| `workspace` | ObjectId → Workspace | Required |
| `user` | ObjectId → User | Required |
| `action` | String | Required, action enum |
| `entityType` | String | Required |
| `entityId` | ObjectId | Required |
| `metadata` | Mixed | Default `{}` |

Entity types:

- `Workspace`
- `Project`
- `Task`
- `Comment`
- `WorkspaceMember`

Indexes:

```js
{ workspace: 1, createdAt: -1 }
{ entityType: 1, entityId: 1 }
```

Timestamps enabled.

The exact action enum is listed in Section 4.

### 8.10 Notification

**File** — `server/src/models/notification.model.js`

| Field | Type | Rules |
|---|---|---|
| `recipient` | ObjectId → User | Required |
| `actor` | ObjectId → User | Required |
| `workspace` | ObjectId → Workspace | Required |
| `type` | String | Required, notification type enum |
| `entityType` | String | Required |
| `entityId` | ObjectId | Required |
| `metadata` | Mixed | Default `{}` |
| `read` | Boolean | Default `false` |

Entity types:

- `Workspace`
- `Project`
- `Task`
- `Comment`
- `WorkspaceMember`

Notification types:

- `task.assigned`
- `workspace.invited`
- `workspace.logo_updated`
- `workspace.logo_removed`
- `member.role_changed`
- `member.removed`

Compound index:

```js
{ recipient: 1, read: 1, createdAt: -1 }
```

Timestamps enabled.

### 8.11 Transactions and referential consistency

MongoDB transactions are used to maintain consistency across related writes.

| Operation | Related writes |
|---|---|
| Workspace creation | Workspace, owner membership, activity |
| Invitation creation | Invitation, activity, notification |
| Invitation acceptance | Invitation status, membership, activity |
| Project deletion | Comments, tasks, project, activity |
| Task deletion | Task, comments, activity |
| Password reset | User password, session revocation |
| Ownership transfer | Membership roles, activity, notification |

### Cascade deletion limitations

Workspace deletion removes:

- Project comments.
- Tasks.
- Projects.
- Workspace activities.
- Pending invitations.
- Workspace memberships.
- Workspace document.

It does not explicitly remove:

- Existing notifications referencing the workspace.
- Non-pending invitation records.
- Cloudinary workspace logo assets.

Project and task deletion can also leave notification references to deleted resources.

MongoDB references do not automatically enforce cascading deletion.

### Query optimization

Implemented techniques include:

- Compound indexes for common workspace/project/task queries.
- Projection of selected fields.
- `populate` for related user information.
- `.lean()` for several read paths.
- Parallel count and data queries.
- Aggregation pipelines for global search and membership lists.

Limitations include:

- Offset pagination with `skip`.
- Regex searches that may scan many documents.
- Multiple queries to resolve workspace access.
- Workspace task queries that first collect project IDs.
- No verified `explain()` output or production query metrics.

---

## 9. Authentication and Session Management

### 9.1 Authentication lifecycle

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Auth API
    participant U as User model
    participant S as Session repository
    participant DB as MongoDB

    B->>A: Register or login
    A->>U: Create user or verify password
    U->>DB: User operation
    A->>A: Sign access and refresh JWTs
    A->>S: Store refresh-token hash
    S->>DB: Create session
    A-->>B: User data and HTTP-only cookies

    B->>A: GET /auth/me
    A->>A: Verify access JWT
    A->>DB: Find user
    A-->>B: Current user

    B->>A: Protected request with expired access token
    A-->>B: 401
    B->>A: POST /auth/refresh-token
    A->>A: Verify refresh JWT
    A->>S: Match active session and token hash
    S->>DB: Atomically update session
    A-->>B: New cookies
    B->>A: Retry original request
```

### 9.2 Registration

`server/src/services/auth.service.js` checks whether the email already exists, creates the user, and generates tokens.

The user model hashes passwords through a pre-save hook.

A new session ID is generated with `mongoose.Types.ObjectId`.

The session stores:

- User ID.
- SHA-256 hash of the refresh token.
- Expiration derived from the JWT `exp` claim.
- Last-used timestamp.

Registration and session creation are not wrapped in a single transaction. A session creation failure can leave a registered account without a successful login response.

### 9.3 Login

Login selects the otherwise-hidden password hash, compares it with bcrypt, and creates a new session.

Each successful login creates a separate session document.

Invalid email or password produces the same `401` message.

### 9.4 Access tokens

Access JWT payload:

```json
{
  "sub": "<user-id>",
  "email": "user@example.com"
}
```

Token lifetime is configured through `ACCESS_TOKEN_EXPIRES_IN`.

`protect.middleware.js`:

1. Reads `req.cookies.accessToken`.
2. Verifies it using `JWT_ACCESS_SECRET`.
3. Checks the subject resembles a valid ObjectId.
4. Retrieves the user.
5. Sets `req.user`.

The middleware does not check a session document.

### 9.5 Refresh tokens

Refresh JWT payload:

```json
{
  "sub": "<user-id>",
  "sid": "<session-id>"
}
```

The refresh token is signed using `JWT_REFRESH_SECRET`.

The server verifies the token, retrieves the user, creates new tokens, and performs a conditional session update.

The update requires:

- Matching session ID.
- Matching user ID.
- Matching current refresh-token hash.
- `revokedAt: null`.
- Future `expiresAt`.

This conditional update provides atomic comparison of the current stored token hash.

### 9.6 Rotation limitation

The refresh token has no random `jti` or other per-rotation nonce.

JWT signing includes the same `sub`, `sid`, and second-resolution issued-at timestamp. If the new token is generated within the same second as the previous token, the resulting token can be identical.

Consequences:

- The new hash can equal the old hash.
- A replayed token may remain acceptable.
- The conditional update does not guarantee one-time use in that case.

**Recommendation** — Include a cryptographically random token identifier in every refresh token, and define an explicit replay-response policy.

### 9.7 Cookie configuration

**File** — `server/src/constants/cookieOptions.js`

| Setting | Access cookie | Refresh cookie |
|---|---|---|
| Name | `accessToken` | `refreshToken` |
| HTTP-only | Yes | Yes |
| Secure | Production only | Production only |
| SameSite | `none` | `none` |
| Max age | `ms(ACCESS_TOKEN_EXPIRES_IN)` | `ms(REFRESH_TOKEN_EXPIRES_IN)` |
| Explicit domain | None | None |
| Explicit path | None | None |

Cookie lifetime values are environment-driven.

**Important** — The development configuration uses `SameSite=None` without `Secure`. Browser acceptance can vary, and this combination is commonly rejected. Local HTTPS or an environment-specific cookie policy should be considered.

### 9.8 Logout

Logout verifies the supplied refresh token, revokes its associated session, and clears both cookies.

Missing or invalid refresh tokens are tolerated.

Previously issued access tokens remain usable until expiration because access validation does not consult the session.

### 9.9 Password reset

The server:

1. Generates 32 random bytes.
2. Encodes the token as hexadecimal.
3. Stores its SHA-256 hash.
4. Sets expiration to 15 minutes.
5. Builds a frontend reset URL.
6. Requests an email through Resend.

On reset, the service looks up the hash with an expiration condition, saves the new password, and revokes all active sessions in a transaction.

**Additional concern** — The reset lookup excludes the reset-token fields by default. The service assigns those fields to `undefined` before saving. Whether the hidden fields are reliably removed by Mongoose in this path should be confirmed with an integration test.

### 9.10 Password change

The authenticated user must provide the current password.

After verification, the new password is saved and all active sessions are revoked transactionally.

The frontend displays success and closes the dialog. It does not explicitly force a fresh login after the change.

Existing access JWTs can remain valid until expiration.

### 9.11 Multiple sessions

Multiple sessions are supported through separate `Session` documents.

- Login creates a new session.
- Logout revokes the current refresh-token session.
- Password change and reset revoke all active sessions.
- TTL cleanup removes expired session documents.
- No session-listing or remote device-management API was identified.

---

## 10. Security

### 10.1 Implemented security measures

| Measure | Implementation |
|---|---|
| Password hashing | bcrypt pre-save hook |
| Password policy | Zod and `PASSWORD_REGEX` |
| JWT signing | Separate access and refresh secrets |
| JWT verification | `jsonwebtoken.verify` |
| HTTP-only cookies | Both token cookies |
| Secure cookies | Enabled when `NODE_ENV=production` |
| Session token hashing | SHA-256 refresh-token hashes |
| Session revocation | `revokedAt` field |
| Session expiry | Query condition and TTL index |
| Role checks | Service-level membership and role checks |
| Input validation | Zod request schemas |
| Security headers | Helmet |
| CORS | Explicit origin allowlist with credentials |
| Rate limiting | Global 500 requests per 15 minutes |
| Upload restrictions | MIME checks, file signature checks, byte limit, pixel limit |
| Image normalization | Sharp decode, resize, WebP conversion |
| Error sanitization | Unexpected errors converted to generic 500 responses |
| Request body limits | 10 KB JSON and URL-encoded bodies |
| Environment validation | Zod schema at startup |

### 10.2 Authentication security limitations

**Access JWT revocation**

`protect.middleware.js` validates the JWT and user but does not check session status. Revoked sessions retain access until the access token expires.

**Refresh replay**

Refresh tokens lack a per-rotation random identifier. Same-second issuance can result in identical tokens.

**Password hashing cost**

`BCRYPT_SALT_ROUNDS` is validated with default 12, but `user.model.js` calls:

```js
bcrypt.hash(this.password, 10)
```

The environment setting does not control the actual cost.

**Session reuse detection**

No explicit family-wide revocation or alerting on detected refresh-token reuse was identified.

### 10.3 CSRF

The application uses cookie authentication and `SameSite=None`.

No CSRF token middleware or explicit Origin/Referer validation for state-changing requests was identified.

CORS controls browser access to responses and preflighted requests. It should not be treated as complete CSRF protection.

**Recommendation** — Add a CSRF defense appropriate to the deployed same-origin proxy arrangement, such as validated CSRF tokens and strict origin checks.

### 10.4 CORS

`server/src/app.js` allows:

- `CLIENT_URL`
- `http://localhost:5173`
- `http://localhost:4173`

Requests without an Origin header are accepted.

`credentials: true` is enabled.

Localhost origins are allowed regardless of environment. Production deployments should consider restricting them to development.

A rejected CORS origin generates a generic `Error`, which the centralized handler converts to `500`.

### 10.5 Rate limiting

`server/src/middlewares/rate-limiter.middleware..js` configures:

- Window — 15 minutes.
- Maximum — 500 requests.
- Standard headers enabled.
- Legacy headers disabled.

The limiter applies globally before routes.

No separate stricter limits were identified for login, registration, forgot password, or token refresh.

The default in-memory rate-limit store is not shared across multiple backend instances.

### 10.6 NoSQL injection

Zod schemas restrict expected request shapes, and repositories construct many queries from validated values.

However:

- `express-mongo-sanitize` is declared but not mounted.
- `hpp` is declared but not mounted.
- Task search passes user-provided search strings directly into MongoDB regex conditions.
- Member listing constructs `new RegExp(search.trim(), "i")` without escaping.

The latter two are potential regex abuse and availability concerns. A malformed expression can also produce a server error.

Global search repositories generally escape regex metacharacters.

### 10.7 XSS

React text rendering provides normal escaping for interpolated text.

No application-wide raw HTML rendering pattern was identified in the inspected user-facing text flows.

Potential concerns include:

- User-supplied workspace logo URLs accepted through the general update endpoint.
- External image URLs loaded by the browser.
- User-generated text included in email templates if future features expand template interpolation.

Helmet is enabled on the API. That does not establish the security headers served by Vercel for the frontend.

### 10.8 File upload security

Implemented controls:

- One file per request.
- 2 MiB limit.
- Allowed MIME types.
- File signature validation.
- Sharp decoding with `failOn: "error"`.
- 16-million-pixel input limit.
- Re-encoding to WebP.
- In-memory upload processing.

Potential limitations:

- Large concurrent uploads consume process memory.
- Cloudinary cleanup is best effort.
- Workspace update can accept an arbitrary logo URL.
- Workspace deletion does not explicitly delete the Cloudinary logo.
- Upload error messages refer to avatar fields even for logo uploads.

### 10.9 Authorization concerns

The main service paths perform membership checks.

Additional concerns include:

- Some operations load the resource and check archive state before membership checks. This can disclose resource state through different error responses.
- Membership checks often occur before the transaction, leaving a possible race if membership changes during the operation.
- Ownership transfer leaves the `Workspace.owner` reference stale.
- Email changes do not require a verification step.
- No account email verification workflow was identified.

### 10.10 Environment handling

`server/src/config/env.js` validates required configuration at import time.

Secrets must be at least 32 characters for JWT signing.

Limitations:

- The two JWT secrets are not required to differ.
- Token duration variables are validated only as strings.
- `MONGODB_URI` is validated as a string without a minimum length.
- `PORT` is parsed in the schema but `server.js` reads `process.env.PORT` directly.

### 10.11 Error disclosure

Unexpected errors return `Internal Server Error`.

Development mode includes a stack trace.

Some errors and cleanup failures are written to `console.error`, including Mongoose cast details. Production log handling and retention are **Not verified**.

### 10.12 Recommended security improvements

1. Add unique refresh-token identifiers.
2. Define immediate access-token invalidation requirements.
3. Add CSRF protection.
4. Apply stricter authentication-specific rate limits.
5. Escape regex input or use bounded search mechanisms.
6. Restrict production CORS origins.
7. Verify email ownership and require reauthentication for sensitive email changes.
8. Enforce distinct JWT secrets and valid duration formats.
9. Remove or correctly configure unused security middleware dependencies.
10. Add security integration tests for cross-workspace access and session revocation.

---

## 11. Frontend State Management

### 11.1 Store configuration

**File** — `client/src/redux/store/store.js`

The Redux store contains:

```text
auth
api
```

The RTK Query reducer and middleware are registered through `apiSlice`.

### 11.2 Authentication slice

**File** — `client/src/features/auth/authSlice.js`

Initial state:

```js
{
  user: null,
  isAuthenticated: false,
  isInitialized: false
}
```

Reducers:

- `setCredentials`
- `clearCredentials`

Both set `isInitialized` to true.

The slice stores user data and UI authentication state. Tokens remain in cookies.

### 11.3 Authentication initialization

`AuthInitializer.jsx` calls `useGetMeQuery()` when the app mounts.

- Success dispatches `setCredentials`.
- Error dispatches `clearCredentials`.

`ProtectedRoute.jsx` displays a loader until initialization completes and redirects unauthenticated users to `/auth/login`.

The redirect stores the attempted location in navigation state. The login implementation navigates to `/dashboard` after success.

### 11.4 RTK Query base query

**File** — `client/src/redux/api/apiSlice.js`

Configuration:

```js
fetchBaseQuery({
  baseUrl: "/",
  credentials: "include"
})
```

The application does not use a frontend API base URL environment variable in the inspected source.

Requests use relative URLs such as:

```text
/api/v1/auth/me
/api/v1/workspaces
```

The custom wrapper handles `401` responses by attempting token refresh and retrying the original request.

Login, registration, and refresh-token requests are excluded from automatic refresh.

### 11.5 Refresh synchronization

The wrapper uses a shared `Mutex` from `async-mutex`.

When multiple requests receive `401`:

1. One request acquires the mutex.
2. It calls `/api/v1/auth/refresh-token`.
3. On success, it retries the original request.
4. Other waiting requests resume after the lock is released.
5. They retry their original requests.

The mutex coordinates requests within the current JavaScript runtime. It does not synchronize separate browser tabs.

If refresh fails, the wrapper returns the original error. It does not universally dispatch `clearCredentials` itself.

A business-level `401`, such as an incorrect current password, can also trigger a refresh attempt because the wrapper checks status rather than an authentication-specific error code.

### 11.6 API modules

All feature APIs inject endpoints into one shared API slice.

| Module | Main endpoints |
|---|---|
| `features/auth/authApi.js` | Register, login, getMe, logout, forgot/reset password |
| `features/workspace/workspaceApi.js` | Workspace CRUD, membership, invitations, overview, activities, logos |
| `features/project/projectApi.js` | Project CRUD, listing, archive, restore |
| `features/task/taskApi.js` | Task CRUD, project/workspace listing, move |
| `features/comment/commentApi.js` | Create, list, update, delete comments |
| `features/notification/notificationApi.js` | List, read, read-all, delete |
| `features/user/userApi.js` | Profile, avatar, password |
| `features/search/searchApi.js` | Global search |

Paths are relative to `client/src/`.

### 11.7 Cache tags

Declared tags:

- `User`
- `Workspace`
- `WorkspaceMember`
- `Project`
- `Task`
- `Comment`
- `Activity`
- `Notification`

Examples:

| Mutation | Invalidated tags |
|---|---|
| Create project | `Project`, `Activity` |
| Update project | `Project`, `Activity` |
| Create task | `Task`, `Activity` |
| Move task | `Task`, `Activity` |
| Create comment | `Comment`, `Activity` |
| Update user | `User` |
| Mark notification read | `Notification` |
| Accept invitation | `Workspace`, `Notification`, `Activity` |
| Transfer ownership | `Workspace`, `WorkspaceMember` |

Tags are mostly broad resource-level tags. Individual entity IDs are not used for fine-grained invalidation.

### 11.8 Query caching and limitations

RTK Query handles caching by endpoint and serialized arguments.

No custom global cache retention duration, automatic polling configuration, or global refetch-on-focus setting was identified.

Several task views copy query results into local component state to support accumulating pages.

This introduces an additional synchronization responsibility. Cache invalidation alone does not necessarily update the local copied task list.

The project task page explicitly reloads after task creation. Other mutation paths should be tested for stale local lists.

No RTK Query `updateQueryData` optimistic cache patches were identified.

The task reorder UI instead performs a local optimistic reorder and rollback.

### 11.9 URL state

Project and task views use `useSearchParams`.

Examples:

```text
?search=dashboard
&status=in_progress
&priority=high
&assignee=unassigned
&sortBy=position
&sortOrder=asc
```

Workspace task filtering uses the URL parameter `project`, which is translated into API parameter `projectId`.

Project listings use `archived` and page/search parameters.

Benefits include shareable filter state and browser navigation support.

### 11.10 Local component state

Local React state is used for:

- Dialog visibility.
- Form fields.
- Search input before debounce.
- Loading-more controls.
- Retry indicators.
- Cropping coordinates and zoom.
- Selected items.
- Drag state.
- Paginated task accumulation.

### 11.11 Context usage

`client/src/features/workspace/context/WorkspaceQueryProvider.jsx` wraps the workspace list query and exposes query state and retry behavior through React Context.

The provider is mounted by `RootLayout.jsx`.

This lets authenticated navigation and dashboard components share workspace query state without passing props through the layout tree.

---

## 12. Performance and Optimization

### Implemented optimizations

| Optimization | Evidence |
|---|---|
| Route-level lazy loading | `client/src/routes/Router.jsx` |
| Dialog code splitting | Project, task, profile, workspace pages |
| Search debounce | `GlobalSearchDialog.jsx`, task pages |
| Paginated lists | Projects, tasks, comments, members, notifications, activities |
| API caching | RTK Query |
| Selective population | Backend repositories |
| Lean queries | Multiple repository read paths |
| Database indexes | Mongoose model definitions |
| Image resizing | Sharp |
| WebP conversion | `image-processing.service.js` |
| Response compression | `server/src/app.js` |
| Component memoization | `ProjectTasks.jsx`, `SortableTaskRow.jsx` |
| Bundle visualization | `client/vite.config.js` |
| Parallel operations | Search, overview counts, pagination count/data queries |

### Route splitting

The route module uses `React.lazy` for public, authentication, dashboard, workspace, project, task, member, activity, notification, profile, and settings pages.

`App.jsx` uses `Suspense` with `GlobalLoader`.

Workspace layouts also provide skeleton fallbacks.

Several dialogs are dynamically imported when needed.

### Search debounce

Global search and task search use a 400 ms delay.

Project and member listing screens also implement delayed URL search updates.

### Pagination

Backend list endpoints use `skip` and `limit`.

Project and workspace task screens request 50 results per load and append subsequent pages while deduplicating IDs.

The UI uses request-generation references to ignore stale responses when filters change.

### Bundle analysis

`client/vite.config.js` configures:

```js
visualizer({
  filename: "./dist/stats.html",
  open: true,
  gzipSize: true,
  brotliSize: true
})
```

The visualizer is configured to generate a report and open it.

This can be inconvenient in noninteractive build environments. Its actual behavior in the deployed build is **Not verified**.

### Database efficiency

Relevant indexes support:

- Membership lookup.
- Workspace project uniqueness.
- Project task status and position.
- Session expiry.
- Workspace activity ordering.
- Notification recipient and read state.

### Performance limitations

- Regex-based search can become expensive as collections grow.
- Deep offset pagination becomes increasingly costly.
- Global search performs multiple aggregation pipelines.
- Workspace-wide task queries first retrieve project IDs.
- Broad RTK Query tags can cause unnecessary refetches.
- Task position values are not rebalanced.
- No measured production latency or throughput results were identified.

### Lighthouse and performance reports

The current README contains Lighthouse values, including desktop performance 100 and mobile performance 96.

No supporting Lighthouse report, measurement artifact, or verified test output was identified in tracked files.

**Status — Not verified.**

Do not present these values as measured results without the original reports.

---

## 13. Accessibility and Responsive Design

### 13.1 Semantic structure

The application uses semantic elements including:

- `main`
- `nav`
- `header`
- `aside`
- `section`
- Heading elements
- Links
- Buttons
- Forms

Examples:

- `client/src/components/layout/RootLayout.jsx`
- `client/src/components/layout/WorkspaceLayout.jsx`
- `client/src/pages/public/Home.jsx`
- `client/src/pages/user/WorkspaceTasksPage.jsx`

Some layouts contain nested `main` elements, which should be checked during accessibility testing.

### 13.2 Dialogs and menus

Base UI primitives provide the foundation for:

- Dialogs
- Alert dialogs
- Dropdown menus
- Popovers
- Select controls
- Sheets
- Toast notifications

Dialog components expose title and description primitives. Close buttons include screen-reader text.

Evidence:

- `client/src/components/ui/dialog.jsx`
- `client/src/components/ui/alert-dialog.jsx`
- `client/src/components/ui/dropdown-menu.jsx`
- `client/src/components/ui/popover.jsx`
- `client/src/components/ui/select.jsx`
- `client/src/components/ui/sheet.jsx`

Focus trapping, restoration, and keyboard behavior depend partly on the primitive implementation. Full behavior has not been manually verified.

### 13.3 Keyboard interactions

Implemented examples include:

- `Ctrl+K` / `Cmd+K` global search.
- Keyboard sensor for task reordering.
- Native button and link controls.
- Focus-visible rings in UI primitives.
- Accessible labels on icon-only buttons.
- Password visibility controls with `aria-label` and `aria-pressed`.

`SortableTaskRow.jsx` gives the drag handle an accessible label based on the task title.

### 13.4 Form accessibility

Authentication and several dialog forms use:

- `htmlFor` and matching input IDs.
- `aria-invalid`.
- `aria-describedby` in some fields.
- Explicit error text.
- Focus helpers for invalid inputs.
- Disabled states during submissions.

Examples:

- `client/src/pages/auth/Login.jsx`
- `client/src/pages/auth/Register.jsx`
- `client/src/pages/auth/ResetPassword.jsx`
- `client/src/features/user/components/EditProfileDialog.jsx`
- `client/src/utils/focus-field.utils.js`

Error association is not uniform across all forms. A full screen-reader audit is **Not verified**.

### 13.5 Live feedback

The app uses:

- Toasts for mutation success and failure.
- Skeletons for loading.
- Retry controls for failed queries.
- Empty states for missing data.
- `aria-live` in parts of the search interface.

Notification buttons include accessible unread counts.

### 13.6 Responsive layouts

Tailwind breakpoint classes control layout changes.

Examples include:

- Desktop workspace sidebar hidden on small screens.
- Mobile workspace navigation presented in a sheet.
- Responsive card grids.
- Stacked mobile form and action layouts.
- Scrollable dialogs.
- Responsive task rows with compact badges.
- Collapsible public navigation.

Evidence:

- `client/src/components/layout/WorkspaceSidebar.jsx`
- `client/src/components/layout/MobileWorkspaceSidebar.jsx`
- `client/src/components/layout/PublicNavbar.jsx`
- `client/src/features/project/components/ProjectTasks.jsx`
- `client/src/features/task/components/WorkspaceTaskRow.jsx`

### 13.7 Reduced motion

`client/src/index.css` includes:

```css
@media (prefers-reduced-motion: reduce) {
  /* Reduced animation and transition durations */
}
```

The rule reduces animation and transition durations and sets automatic scrolling.

Some JavaScript calls explicitly request smooth scrolling, which should be checked against reduced-motion preferences in runtime testing.

### 13.8 Theme support

`ThemeProvider.jsx` uses `next-themes` with:

- Class-based theme attributes.
- System theme default.
- System theme detection.
- Transition suppression during theme changes.

CSS variables in `client/src/index.css` define light and dark design tokens.

### 13.9 Accessibility verification gaps

The following remain **Not verified**:

- WCAG conformance.
- Contrast ratios across all themes and states.
- Screen-reader announcements in every workflow.
- Full keyboard-only navigation.
- Focus restoration after every dialog.
- Touch target dimensions across devices.
- Browser and assistive-technology compatibility.

---

## 14. Local Development and Setup

### 14.1 Prerequisites

- Node.js
- npm
- MongoDB deployment supporting transactions
- Cloudinary account and API credentials
- Resend API key for password-reset email requests

### Node.js version

Neither application declares an `engines` field in its root package manifest.

The lockfiles show relevant dependency requirements:

- Vite `8.1.4` — Node `^20.19.0 || >=22.12.0`.
- ESLint `10.x` — Node `^20.19.0 || ^22.13.0 || >=24`.
- Mongoose `9.7.4` — Node `>=20.19.0`.

Node 24 is a compatible choice for these inspected engine constraints.

A project-wide Node version pin is **Not verified** because no `.nvmrc`, `.node-version`, or root engine declaration was identified.

### 14.2 Clone

```bash
git clone https://github.com/adarshdhauni/project-management-saas.git
cd project-management-saas
```

### 14.3 Install dependencies

The applications have separate npm manifests and lockfiles.

```bash
cd server
npm ci
```

```bash
cd ../client
npm ci
```

There is no root package manifest or workspace orchestration script.

### 14.4 Configure environment

Create `server/.env` using the variables in Section 15.

The repository contains no tracked `.env.example`.

The server validates environment variables at startup, including Cloudinary and Resend credentials even if those features are not immediately used.

### 14.5 Database setup

Use a MongoDB replica set or another deployment supporting transactions.

MongoDB Atlas is suitable when configured with:

- A database user.
- Network access rules.
- A connection URI.
- Appropriate database permissions.

The server connects using:

```js
mongoose.connect(process.env.MONGODB_URI)
```

**Evidence** — `server/src/database/connectDB.js`.

### 14.6 Start the backend

From `server/`:

```bash
npm run start
```

The production start script runs:

```text
node src/server.js
```

The development script is:

```bash
npm run dev
```

It invokes `nodemon src/server.js`.

**Setup limitation** — `nodemon` is absent from `server/package.json` and the inspected lockfile. The development command can fail on a fresh installation unless nodemon is separately available.

A manifest-supported alternative is:

```bash
npm run start
```

That does not provide nodemon’s automatic restart behavior.

### 14.7 Start the frontend

From `client/`:

```bash
npm run dev
```

Vite normally serves the development application on port 5173.

### 14.8 Local API routing limitation

The frontend sends requests to relative `/api/v1` URLs.

`client/vite.config.js` does not define `server.proxy`.

`client/vercel.json` rewrites requests only in the Vercel deployment environment.

Therefore, running the two documented development commands alone does not establish local API routing.

A local setup needs an additional reverse proxy configuration or another explicitly configured API base URL.

For example, a future Vite configuration could include:

```js
server: {
  proxy: {
    "/api": {
      target: "http://localhost:5000",
      changeOrigin: true
    }
  }
}
```

This configuration is **not currently present** in the repository. It is shown to explain the missing setup dependency.

Cookie settings must also be compatible with the local browser environment.

### 14.9 Build

From `client/`:

```bash
npm run build
```

The Vite build outputs to `dist/` by default.

No backend compilation step is configured.

### 14.10 Preview

From `client/`:

```bash
npm run preview
```

Vite preview serves the production build locally. It does not automatically apply Vercel rewrites.

### 14.11 Local workflow summary

1. Install dependencies in both application directories.
2. Configure the server environment.
3. Start a transaction-capable MongoDB deployment.
4. Start the backend.
5. Configure local API routing.
6. Start Vite.
7. Register an account and create a workspace.

Actual end-to-end local startup was **Not verified**, because runtime startup would require external service configuration and database access.

---

## 15. Environment Variables

### Server variables

**Source** — `server/src/config/env.js`

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `PORT` | No | `5000` | HTTP listening port |
| `NODE_ENV` | Yes | None | `development`, `production`, or `test` |
| `MONGODB_URI` | Yes | None | MongoDB connection string |
| `BCRYPT_SALT_ROUNDS` | No | `12` | Validated 10–15, currently unused by hashing |
| `RESEND_API_KEY` | Yes | None | Resend client configuration |
| `JWT_ACCESS_SECRET` | Yes | None | Access JWT signing and verification |
| `JWT_REFRESH_SECRET` | Yes | None | Refresh JWT signing and verification |
| `ACCESS_TOKEN_EXPIRES_IN` | Yes | None | Access token and cookie lifetime |
| `REFRESH_TOKEN_EXPIRES_IN` | Yes | None | Refresh token and cookie lifetime |
| `CLIENT_URL` | Yes | None | Allowed frontend origin and reset-link base |
| `CLOUDINARY_CLOUD_NAME` | Yes | None | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | None | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | None | Cloudinary API secret |

JWT secrets must contain at least 32 characters.

All required variables are validated for every environment, including development and test.

### Example `server/.env`

```dotenv
NODE_ENV=development
PORT=5000

MONGODB_URI=<transaction-capable-mongodb-connection-string>

BCRYPT_SALT_ROUNDS=12

JWT_ACCESS_SECRET=<unique-access-secret-at-least-32-characters>
JWT_REFRESH_SECRET=<different-refresh-secret-at-least-32-characters>

ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

RESEND_API_KEY=<resend-api-key>

CLOUDINARY_CLOUD_NAME=<cloudinary-cloud-name>
CLOUDINARY_API_KEY=<cloudinary-api-key>
CLOUDINARY_API_SECRET=<cloudinary-api-secret>
```

The example token lifetimes are illustrative values. The repository does not specify default access or refresh lifetimes.

Do not commit real secrets.

### Frontend variables

No `import.meta.env` usage was identified in `client/src/`.

The frontend API base is hardcoded to `/`, and the deployment API destination is defined in `client/vercel.json`.

A local `client/.env` exists in the workspace, but its contents were not disclosed or relied upon.

No frontend environment variable is required by the inspected source.

### Production considerations

`CLIENT_URL` should match the deployed frontend origin exactly, without an unexpected trailing slash.

For the supplied deployment, the intended value is:

```dotenv
CLIENT_URL=https://project-management-saas-three.vercel.app
```

This is an expected configuration value derived from the repository’s URL references. The actual Render environment is **Not verified**.

### Git ignore behavior

The root `.gitignore` ignores:

- `.env`
- `.env.*`
- `node_modules`
- Logs
- Build output
- Coverage
- IDE files
- Cache directories

The `.env.*` pattern also matches `.env.example` unless an exception is added.

---

## 16. Available Scripts

### Client

**File** — `client/package.json`

| Script | Command | Description |
|---|---|---|
| `dev` | `vite` | Start Vite development server |
| `build` | `vite build` | Generate production frontend build |
| `lint` | `eslint .` | Run ESLint |
| `lint:fix` | `eslint . --fix` | Apply automatic lint fixes |
| `preview` | `vite preview` | Preview production build |

### Server

**File** — `server/package.json`

| Script | Command | Description |
|---|---|---|
| `dev` | `nodemon src/server.js` | Start development server with nodemon |
| `start` | `node src/server.js` | Start backend |
| `lint` | `eslint .` | Run ESLint |
| `lint:fix` | `eslint . --fix` | Apply automatic lint fixes |

### Script limitations

- `nodemon` is not declared in the server dependencies or devDependencies.
- No root-level scripts exist.
- No test scripts exist.
- `lint:fix` modifies source files and was not executed during this audit.
- No backend build script exists.
- No deployment script exists in either manifest.

---

## 17. Deployment

### 17.1 Frontend deployment

The repository contains `client/vercel.json`.

```json
{
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://project-management-saas-vaet.onrender.com/api/$1"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

The first rewrite proxies API requests to the Render backend.

The second provides SPA fallback for browser routes.

**Expected deployment settings**

| Setting | Value |
|---|---|
| Project root | `client` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Framework | Vite |
| Hosting | Vercel |

These settings follow the application structure and scripts. The actual Vercel dashboard configuration is **Not verified**.

### 17.2 Backend deployment

The Render backend URL is hardcoded in the Vercel rewrite.

**Expected settings**

| Setting | Value |
|---|---|
| Root directory | `server` |
| Install command | `npm ci` |
| Start command | `npm run start` |
| Runtime | Node.js |
| Port | Platform-provided `PORT` or fallback 5000 |

No `render.yaml` or equivalent Render infrastructure configuration was identified.

Actual Render build commands, region, service plan, deployment branch, and scaling configuration are **Not verified**.

### 17.3 Database deployment

The backend requires `MONGODB_URI`.

MongoDB Atlas is named in the project context and existing README. The code supports a MongoDB URI generally.

The actual Atlas cluster, tier, region, backup policy, and network configuration are **Not verified**.

Transactions require a compatible MongoDB deployment.

### 17.4 Production request flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant V as Vercel
    participant R as Render API
    participant M as MongoDB

    B->>V: GET /dashboard
    V-->>B: SPA index.html
    B->>V: GET /api/v1/auth/me
    V->>R: Rewrite API request
    R->>R: Verify cookie and JWT
    R->>M: Retrieve user
    M-->>R: User document
    R-->>V: JSON response
    V-->>B: Response
```

The browser addresses the frontend origin for API requests. The rewrite forwards requests to the backend URL.

Whether all cookie headers are preserved as expected by the live proxy is **Not verified**.

### 17.5 Cookies and deployed domains

The backend sets:

- `HttpOnly`
- `Secure` in production
- `SameSite=None`

The cookie options do not specify a domain.

With the Vercel rewrite, the intended browser-facing API URL is on the frontend origin.

Direct browser requests to the Render domain would involve cross-origin cookie and CORS considerations.

The backend’s `CLIENT_URL` must match the authorized frontend origin.

### 17.6 External services

| Service | Purpose | Configuration |
|---|---|---|
| Cloudinary | Image storage | Cloud name, API key, API secret |
| Resend | Password-reset email | API key |
| MongoDB | Persistent application data | URI |
| Vercel | Frontend and API rewrite | `client/vercel.json` |
| Render | Backend hosting | URL in rewrite |

Resend uses the sender `onboarding@resend.dev` in `email.service.js`.

Production sender verification and actual email delivery are **Not verified**.

The service awaits `resend.emails.send()` without explicitly checking a returned error field. Provider failures that are returned as data rather than thrown may not be detected.

### 17.7 Deployment considerations

- Set production environment variables before server startup.
- Use a MongoDB deployment supporting transactions.
- Configure MongoDB network access for the backend.
- Ensure Cloudinary and Resend credentials are available.
- Use a valid production email sender when needed.
- Check cookie behavior through the Vercel rewrite.
- Consider distributed rate limiting if scaling the backend.
- Avoid running duplicate cron jobs across multiple instances.
- Verify the visualizer configuration does not interfere with noninteractive builds.

### 17.8 CI/CD

No GitHub Actions workflow or other CI configuration was identified in tracked files.

Deployment automation settings in hosting dashboards are **Not verified**.

---

## 18. Testing

### 18.1 Automated tests

No tracked unit, integration, component, or end-to-end test files were identified.

No test runner configuration or `test` script was found.

| Test category | Status |
|---|---|
| Backend unit tests | Not identified |
| API integration tests | Not identified |
| Database integration tests | Not identified |
| React component tests | Not identified |
| End-to-end tests | Not identified |
| Authentication security tests | Not identified |
| CI test workflow | Not identified |

No Jest, Vitest, Playwright, Cypress, or Supertest setup was identified in the manifests.

### 18.2 Lint verification

Read-only ESLint execution was performed against both applications.

| Application | Result |
|---|---|
| Client | 119 errors, 7 warnings |
| Server | 3 errors, 0 warnings |

Both commands exited with status 1.

Frontend errors included:

- Unused imports.
- React Hooks rules concerning synchronous state updates in effects.
- Empty catch blocks.
- React Refresh export restrictions.
- Undefined `__dirname` in `vite.config.js`.

Server errors were reported in:

- `server/src/middlewares/error-handler.middleware.js`
- `server/src/repositories/workspace-member.repository.js`
- `server/src/services/email.service.js`

### 18.3 Runtime verification

The following were not executed:

- Database migrations or writes.
- API integration tests.
- Browser end-to-end tests.
- Production build.
- Image uploads.
- Email delivery.
- Deployment health checks.

A production build was avoided because it would generate build artifacts, conflicting with the read-only audit requirement.

### 18.4 Suggested testing priorities

These are recommendations, not existing coverage.

1. Authentication and refresh-token rotation.
2. Session revocation after logout and password changes.
3. Cross-workspace authorization.
4. Invitation acceptance, expiration, and duplicate handling.
5. Project archive restrictions.
6. Transactional cascade deletion.
7. Task ordering and concurrent moves.
8. Comment ownership permissions.
9. Upload validation and cleanup.
10. Frontend query invalidation and local task synchronization.

---

## 19. Engineering Decisions

The following decisions are demonstrated by the code. Benefits and trade-offs are architectural interpretations, not claims about the developer’s personal motivation.

| Decision | Implementation | Benefit | Trade-off |
|---|---|---|---|
| React SPA | Browser routing and client rendering | Shared interactive layouts and navigation | Requires SPA fallback and client-side metadata handling |
| REST API | Resource-oriented Express routes | Clear HTTP contracts | Cross-resource workflows require multiple endpoints |
| Feature-based frontend | Domain folders under `features/` | Related UI and API logic stay together | Shared behavior can become fragmented |
| Layered backend | Controllers, services, repositories, models | Separates transport, business logic, and persistence | More files and indirection |
| RTK Query | Shared API slice and injected endpoints | Caching and invalidation | Broad tags can refetch more data than needed |
| Redux auth slice | User and authentication flags | Consistent identity across layouts | Can become stale if session changes elsewhere |
| HTTP-only cookies | Access and refresh cookies | Reduces direct token exposure to JavaScript | Requires CSRF and cookie configuration |
| Persistent sessions | MongoDB session documents | Supports per-login revocation | Access JWTs remain independent of revocation |
| Refresh-token hashing | SHA-256 stored token hash | Avoids storing raw refresh tokens | Rotation needs unique token issuance |
| Workspace RBAC | Membership roles checked in services | Central business authorization | Repeated checks can drift |
| Zod | Request and environment schemas | Explicit validation and normalization | Schemas must stay aligned with UI and models |
| MongoDB transactions | Multi-document operations | Consistent related writes | Requires transaction-capable deployment |
| Sparse task positions | Numeric midpoint ordering | Usually updates one task per move | Precision and collision concerns |
| dnd-kit | Pointer and keyboard sensors | Interactive sortable list | Client state must reconcile with server |
| Sharp processing | Fixed-size WebP output | Predictable image dimensions and size | CPU and memory consumption |
| Cloudinary | External image storage | Keeps binary data outside MongoDB | External cleanup cannot be atomic with DB writes |
| Lazy loading | Route and dialog imports | Reduces initial code loading | More asynchronous boundaries |
| Centralized errors | `ApiError` and error middleware | Consistent API failures | Generic handling can obscure diagnostics |
| Vercel rewrite | Same-origin frontend API path | Simplifies browser API URLs | Local development needs equivalent routing |

### Service and repository separation

Services enforce rules such as workspace membership and archived-project restrictions.

Repositories encapsulate Mongoose queries, projections, aggregation pipelines, and updates.

This arrangement allows business operations to be understood without embedding every database query directly in controllers.

The implementation is a practical layered architecture. It does not implement formal domain-driven design boundaries or a dependency injection framework.

### Transactional activity logging

Many mutations create activity records within the same database transaction as the resource change.

This reduces the risk of a successful write without its corresponding activity record.

The trade-off is that an activity creation failure can cause the primary operation to fail.

### Authentication trade-offs

The combination of short-lived access tokens and persistent refresh sessions avoids a session lookup for every protected request.

The trade-off is delayed access-token revocation.

### Image processing trade-offs

Server-side re-encoding ensures consistent output and prevents storing arbitrary uploaded binaries as images.

Processing uses CPU and memory. The Cloudinary/database boundary requires compensating cleanup.

### Task ordering trade-offs

Sparse positions avoid rewriting every task during normal reordering.

A production-scale implementation would benefit from collision handling and position normalization.

---

## 20. Error Handling

### 20.1 Backend error model

**File** — `server/src/utils/api-error.utils.js`

`ApiError` extends `Error` and contains:

- `statusCode`
- `success: false`
- `errors`

Services throw `ApiError` for expected business failures.

### 20.2 Async error propagation

**File** — `server/src/utils/async-handler.utils.js`

Controllers and authentication middleware use an async wrapper that forwards rejected promises to Express through `next`.

### 20.3 Validation errors

`server/src/middlewares/validate.middleware.js` parses:

- Request body.
- Route parameters.
- Query parameters.

Parsed query values are stored in `req.validatedQuery`.

Zod errors are converted into `400` responses with field-path messages.

### 20.4 Centralized error handler

**File** — `server/src/middlewares/error-handler.middleware.js`

The handler recognizes:

| Error | Response |
|---|---|
| Zod error | 400 |
| Mongoose CastError | 400 |
| MongoDB duplicate key | 409 when key information is available |
| JWT verification error | 401 |
| Multer size limit | 413 |
| Other Multer errors | 400 |
| Unknown error | 500 |

Development responses include a stack trace.

An expired JWT is also a `JsonWebTokenError`, and the handler checks the general JWT error before the expired-token type. The resulting message can therefore be generic.

### 20.5 Not-found handling

`server/src/app.js` registers a final middleware that creates a `404` `ApiError` for unmatched routes.

Individual services return `404` when required resources are absent.

### 20.6 Authorization errors

- `401` indicates missing or invalid authentication.
- `403` indicates a user lacks workspace access or permission.
- `409` is used for conflicts such as duplicate resources or already-processed invitations.
- `410` indicates an expired invitation.

### 20.7 Frontend handling

The frontend uses:

- RTK Query error state.
- `.unwrap()` for mutation promises.
- `getErrorMessage` helper.
- Toast feedback.
- Retry buttons.
- Error state components.
- Skeleton loading states.
- Empty state components.

Relevant files:

- `client/src/utils/get-error-message.utils.js`
- `client/src/components/feedback/error/ErrorState.jsx`
- `client/src/components/feedback/error/AccessDeniedPage.jsx`
- `client/src/components/feedback/error/RouteErrorPage.jsx`
- `client/src/components/feedback/error/NotFoundPage.jsx`
- `client/src/components/ui/toast.jsx`

### 20.8 Workspace access handling

`WorkspaceLayout.jsx` queries the current workspace membership.

- Loading displays a workspace skeleton.
- `404` redirects to `/dashboard`.
- `403` displays `AccessDeniedPage`.
- Other errors show a retryable error state.
- Successful membership retrieval renders the workspace layout.

### 20.9 Route errors

`Router.jsx` defines `RouteErrorPage` as an error element.

The wildcard route renders `NotFoundPage`.

Project and task pages also redirect after selected `404` responses.

### 20.10 Error propagation example

```mermaid
flowchart LR
    A[Service throws ApiError] --> B[Async handler]
    B --> C[Express error middleware]
    C --> D[JSON error response]
    D --> E[RTK Query error]
    E --> F[Component]
    F --> G[Toast or retry state]
```

### Error-handling inconsistencies

- Some catch blocks silently ignore failures.
- Avatar removal returns an incorrectly constructed response.
- Image upload errors use avatar-specific wording for logo uploads.
- Some UI actions remain visible for users who lack the required role, allowing backend rejection to provide the final feedback.
- Several controller responses use inconsistent data shapes.

---

## 21. Challenges and Lessons Learned

These are technical challenges visible in the implementation. The repository does not establish the developer’s personal experience or chronology.

### 21.1 Concurrent token refresh

Several API requests can fail with `401` at the same time.

The frontend mutex serializes refresh requests, while the backend uses a conditional session update.

The remaining challenge is coordinating multiple tabs and ensuring each rotation produces a distinct token.

### 21.2 Workspace-level authorization

Resources are nested through workspace, project, task, and comment references.

The backend resolves these relationships before checking membership.

The lesson is that authentication establishes identity, while resource authorization must be evaluated for each operation.

### 21.3 Multi-document consistency

Creating a workspace or task can require related activity and notification records.

Transactions keep these writes consistent.

External image storage introduces a separate consistency boundary because Cloudinary cannot participate in a MongoDB transaction.

### 21.4 Task ordering

Sparse positions reduce the need to rewrite entire lists.

The approach introduces precision, concurrency, and ordering-collision considerations.

The frontend also needs to reconcile optimistic local movement with server persistence.

### 21.5 Cache synchronization

RTK Query invalidation handles many resource changes.

Task lists additionally maintain local accumulated pages, which makes refresh behavior more complex.

The challenge is ensuring query cache changes and local task state remain consistent.

### 21.6 Invitation lifecycle

Invitations involve persistent status, expiry, identity checks, membership creation, and notification actions.

The implementation combines scheduled expiry with immediate checks during acceptance and rejection.

The route-ordering issue illustrates why static routes should precede conflicting parameterized routes.

### 21.7 Deployment cookies

The application uses separate frontend and backend hosts with a Vercel rewrite.

Cookie attributes, CORS, proxy behavior, and local development routing must agree.

The repository currently demonstrates this complexity through production rewrite configuration and incomplete local proxy configuration.

### 21.8 Image handling

Images pass through browser cropping, multipart validation, file signature detection, Sharp processing, Cloudinary storage, and database updates.

Failure handling must account for external uploads that succeed before a database write fails.

### 21.9 Search performance

Global search needs to find multiple resource types while preserving workspace boundaries.

The implementation uses scoped aggregation pipelines, relevance scores, and result limits.

Regex scans and lookups become scalability concerns as data grows.

---

## 22. Known Limitations

### High-impact implementation limitations

| Area | Limitation | Evidence |
|---|---|---|
| Local setup | No Vite API proxy | `client/vite.config.js` |
| Development script | Undeclared nodemon dependency | `server/package.json` |
| Authentication | Access JWT remains valid after session revocation | `protect.middleware.js` |
| Refresh rotation | Same-second tokens can be identical | `user.model.js`, `auth.service.js` |
| CSRF | No explicit CSRF protection identified | `server/src/app.js` |
| Ownership | Workspace owner reference not updated on transfer | `workspace.service.js` |
| Invitation routing | GET invitation list shadowed by workspace ID route | `workspace.routes.js` |
| Avatar removal | Incorrect response argument order | `user.controller.js` |
| Task editing | Empty optional fields are omitted, affecting clearing | `TaskDialog.jsx` |
| Task ordering | No rebalance or uniqueness protection | `task.service.js`, `task.model.js` |
| Security middleware | Declared sanitization and HPP packages are unused | `server/package.json`, `app.js` |
| Search | Raw regex in task/member list filtering | Relevant repositories |
| Testing | No automated test suite identified | Manifests and tracked files |
| Code quality | Both lint commands fail | Read-only ESLint results |

### Additional limitations

- Invitation cancellation is missing.
- Invitations require an existing registered user.
- No invitation email delivery.
- No session management interface.
- No email verification flow.
- No real-time notification transport.
- No explicit notification polling.
- No billing implementation.
- No dedicated Kanban status-column board.
- No project-level membership model.
- No automatic cleanup of every referenced notification after deletion.
- No explicit workspace-logo cleanup during workspace deletion.
- No documented shared rate-limit store.
- No CI workflow identified.
- No tracked environment example.
- No verified performance benchmark artifacts.
- No verified standalone application screenshots beyond the social graphic.
- No tracked Render infrastructure configuration.
- No explicit API documentation specification such as OpenAPI.

### Documentation discrepancies

The existing `README.md` contains:

- Ecommerce storefront features.
- Product, cart, checkout, order, wishlist, and payment API sections.
- Desktop and mobile screenshot paths under `assets/screenshots/` that do not exist in the tracked repository.
- Lighthouse scores without supporting reports.
- Claims of a drag-and-drop task board that overstate the actual list implementation.

`docs/ARCHITECTURE.md` also describes planned boards, lists, and drag-and-drop between lists that are not demonstrated by the actual models and routes.

These documents should be treated as historical or inaccurate where they conflict with source code.

---

## 23. Recommended Future Improvements

### 23.1 Testing

**Priority — High**

- Add integration tests for authentication and permission checks.
- Test transaction behavior against a replica-set-compatible MongoDB environment.
- Add API tests for invalid IDs, duplicate records, and archived projects.
- Add frontend tests for authentication initialization and error states.
- Add end-to-end tests for workspace invitation acceptance.
- Test task reorder persistence and rollback.
- Add regression tests for avatar removal and clearing task fields.

### 23.2 Security

**Priority — High**

- Add unique refresh-token identifiers.
- Define and implement an access-token revocation strategy.
- Add CSRF defenses.
- Add stricter login, registration, and password-reset rate limits.
- Restrict production CORS origins.
- Escape user input in regex-based filters.
- Require email verification for email changes.
- Validate token durations and distinct secrets.
- Review authentication response fields and error disclosure.

### 23.3 Data consistency

**Priority — High**

- Update `Workspace.owner` during ownership transfer.
- Correct the invitation listing route order.
- Define cleanup policies for notifications and completed invitations.
- Delete or reconcile Cloudinary assets when workspaces are deleted.
- Add task position collision handling and rebalancing.
- Review authorization checks that occur outside transactions.

### 23.4 Performance

**Priority — Medium**

- Measure query plans for global search and task lists.
- Add indexes based on actual query plans.
- Consider cursor pagination for large activity and comment histories.
- Reduce broad cache invalidation where measurements justify it.
- Evaluate search indexing if regex scans become a bottleneck.
- Measure bundle output before adding further splitting.
- Bound image processing concurrency.

### 23.5 Scalability

**Priority — Medium**

- Use a shared rate-limit store if multiple backend instances are deployed.
- Coordinate invitation expiration jobs across instances.
- Consider a durable job mechanism for external image cleanup.
- Separate expensive image work if concurrent processing becomes a measured problem.
- Establish monitoring for database connections and request latency.

### 23.6 Developer experience

**Priority — High**

- Declare `nodemon` or change the development script to a supported Node watch command.
- Add a tracked `.env.example` with safe placeholders.
- Configure local API proxying.
- Pin a supported Node version.
- Resolve lint errors.
- Add CI checks for lint, tests, and builds.
- Add an API contract specification if useful to contributors.
- Clarify the `client/README.md` template content.

### 23.7 User experience

**Priority — Medium**

- Correct stale user state after avatar removal.
- Ensure task fields can be cleared.
- Align visible actions with actual permissions.
- Improve notification freshness.
- Preserve and use the intended route after login.
- Review focus handling and error associations.
- Add explicit feedback for failed reorder operations.

### 23.8 Product functionality

**Priority — Based on product goals**

- Invitation cancellation.
- Session and device management.
- Email verification.
- Optional status-column task view if Kanban workflows are desired.
- Notification preferences.
- More advanced reporting if required by users.

Paid plans should remain described as planned until billing, entitlements, and subscription lifecycle handling exist.

### 23.9 Infrastructure

**Priority — Medium**

- Add reproducible deployment configuration where appropriate.
- Separate readiness from liveness checks.
- Configure structured application logging.
- Establish backup and recovery procedures.
- Monitor external provider failures.
- Configure a production email sender.
- Ensure bundle visualization works in noninteractive builds.

---

## 24. README Assets and Metadata

### 24.1 Available visual assets

| Path | Format | Dimensions | Contents | README suitability |
|---|---|---|---|---|
| `client/public/og-image.png` | PNG | 2400 × 1260 | Taskflow promotional graphic with workspace dashboard preview | Excellent hero image |
| `client/public/taskflow-favicon.svg` | SVG | 64 × 64 viewBox | Black rounded square with white T/check mark | Suitable logo or favicon |
| `client/src/assets/hero.png` | PNG | 343 × 361 | Abstract layered purple graphic | Decorative only |
| `client/src/assets/react.svg` | SVG | Not measured | React logo | Low relevance |
| `client/src/assets/vite.svg` | SVG | Not measured | Vite logo | Low relevance |

The PNG dimensions were checked directly from the local files.

### 24.2 Open Graph image

`client/public/og-image.png` depicts:

- Taskflow branding.
- Full-stack project management SaaS text.
- A framed workspace overview.
- Project, task, and member counts.
- Recent projects.
- Recent activity.
- Technology names.

It is suitable for the README hero section.

Example Markdown:

```markdown
![Taskflow project management workspace preview](client/public/og-image.png)
```

The image contains a dashboard preview, but no separate raw dashboard screenshot was identified.

### 24.3 Screenshots

No tracked screenshot directory exists.

No separate assets were identified for:

- Authentication screens.
- Workspace settings.
- Project details.
- Task details.
- Comments.
- Notifications.
- Mobile navigation.

The current README references screenshot paths under:

```text
assets/screenshots/desktop/
assets/screenshots/mobile/
```

Those files are absent from the tracked repository.

README screenshot sections should use only existing assets until actual screenshots are added.

### 24.4 SEO metadata

**Static metadata**

`client/index.html` includes:

- HTML language `en`.
- Character encoding.
- Viewport metadata.
- Description.
- Google site-verification metadata.
- Open Graph type, site name, title, description, URL, and image.
- Twitter card metadata.
- Theme color.
- Favicon link.
- Page title.

The HTML declares Open Graph image dimensions of 1200 × 630. The actual local PNG is 2400 × 1260.

### 24.5 Dynamic route metadata

| File | Behavior |
|---|---|
| `client/src/components/seo/RouteMetadata.jsx` | Updates document title and description |
| `client/src/components/seo/RouteCanonical.jsx` | Adds canonical URL on `/` |
| `client/src/components/seo/RouteRobots.jsx` | Controls robots metadata |
| `client/src/components/seo/RouteStructuredData.jsx` | Adds homepage JSON-LD |
| `client/src/constants/seo.constants.js` | Maps route paths to titles and descriptions |

The structured data uses:

- `SoftwareApplication`
- `BusinessApplication`
- `Web`
- `isAccessibleForFree: true`

Dynamic metadata is applied in the browser after React renders. Search engine rendering behavior is **Not verified**.

### 24.6 Robots and sitemap

`client/public/robots.txt` permits crawling and references:

```text
https://project-management-saas-three.vercel.app/sitemap.xml
```

`client/public/sitemap.xml` contains only the public homepage.

Robots metadata behavior:

- `/` — `index, follow`
- Dashboard routes — `noindex, nofollow`
- Authentication routes — `noindex, follow`
- Other routes — default `noindex, follow`

Private pages are not included in the sitemap.

### 24.7 Existing README

**File** — `README.md`

The current README includes:

- Taskflow title and description.
- Live demo and repository badges.
- MIT badge.
- Technology badges.
- Open Graph image.
- Table of contents.
- Overview and highlights.
- Setup, scripts, architecture, and API sections.
- Security and accessibility sections.
- Deployment and testing sections.
- Contribution guidance.
- Contact links.

The file also contains substantial unrelated ecommerce content and missing screenshot references.

The working tree reported `M README.md` before the audit began. That existing modification was left untouched.

### 24.8 License

**File** — `LICENSE`

The repository contains the MIT License.

The copyright line names Adarsh and 2026.

The README may accurately include an MIT badge linked to `LICENSE`.

### 24.9 Contribution guidance

The root README contains a contribution section describing:

1. Forking the repository.
2. Creating a feature branch.
3. Committing changes.
4. Pushing the branch.
5. Opening a pull request.

No separate `CONTRIBUTING.md` was identified.

### 24.10 Contact information

The existing README publicly documents:

- GitHub profile.
- Portfolio link.
- LinkedIn profile.
- LeetCode profile.
- Email contact.

These are author-provided README details. Their current validity is **Not verified**.

### 24.11 Recommended README metadata

Useful verified README elements include:

- Project title.
- Short product description.
- Live frontend link.
- Repository link.
- MIT license badge.
- React, Vite, Node.js, Express, MongoDB, Mongoose, Redux Toolkit, Tailwind CSS, Zod, and JWT badges.
- Cloudinary and Resend where relevant.
- Architecture diagram.
- Feature summary.
- Setup and environment instructions.
- API reference.
- Security limitations and testing status.

Avoid badges claiming passing tests, verified performance scores, or successful CI without supporting evidence.

---

### Final accuracy checklist

| README Information | Status | Evidence / Notes |
|---|---|---|
| Project overview | Verified | React SPA and Express API implementation |
| Technology stack | Verified | Both manifests and source imports; Base UI replaces the assumed Radix foundation |
| Features | Partial | Core features verified, with invitation routing and task form limitations |
| Architecture | Verified | Routes, controllers, services, repositories, and models |
| API reference | Verified | All registered routes inspected, including shadowed invitation listing |
| Database schema | Verified | Ten Mongoose models and declared indexes |
| Authentication | Partial | Implemented lifecycle, with refresh rotation and revocation limitations |
| Security | Partial | Implemented controls and identified gaps |
| State management | Verified | Redux auth slice, RTK Query, mutex, URL and local state |
| Performance | Partial | Static optimizations verified, benchmark scores unverified |
| Accessibility | Partial | Concrete implementation inspected, runtime conformance unverified |
| Setup instructions | Partial | Scripts verified, local proxy and nodemon gaps |
| Environment variables | Verified | Zod configuration inspected |
| Scripts | Verified | Both package manifests inspected |
| Deployment | Partial | Vercel rewrite verified, hosting dashboard settings unverified |
| Testing | Verified | No test suite identified, lint failures observed |
| Engineering decisions | Verified | Decisions grounded in implementation |
| Screenshots and assets | Verified | Promotional PNG and favicon present, referenced screenshot paths missing |

**Audit conclusion**

Taskflow has a substantial implementation covering workspace collaboration, projects, task management, session-based authentication, activity tracking, notifications, search, and image processing.

A professional README can accurately describe these capabilities and the layered architecture. The highest-priority documentation corrections are the actual sortable-list task interface, Base UI dependency, in-app invitation delivery, local setup limitations, and unverified performance claims.

The repository remained unchanged during the audit. The pre-existing `README.md` modification was preserved.
