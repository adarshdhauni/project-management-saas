<div align="center">

<img src="client/public/taskflow-favicon.svg" width="64" height="64" alt="Taskflow logo" />

# 📋 Taskflow

**Full-Stack Project Management SaaS**

Taskflow brings private workspaces, projects, tasks, comments, activity history and team notifications together in a React application backed by an Express API and MongoDB.

<br>

<p>
  <a href="https://project-management-saas-three.vercel.app/">
    <img src="https://img.shields.io/badge/Live-Demo-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <a href="https://project-management-saas-vaet.onrender.com">
    <img src="https://img.shields.io/badge/Backend-API-46E3B7?style=for-the-badge&logo=render&logoColor=black" alt="Backend API" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-18181B?style=for-the-badge" alt="MIT License" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/React_Router-CA4245?style=flat-square&logo=reactrouter&logoColor=white" alt="React Router" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-764ABC?style=flat-square&logo=redux&logoColor=white" alt="Redux Toolkit" />
  <img src="https://img.shields.io/badge/RTK_Query-764ABC?style=flat-square&logo=redux&logoColor=white" alt="RTK Query" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Base_UI-000000?style=flat-square&logoColor=white" alt="Base UI" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Mongoose-880000?style=flat-square&logo=mongoose&logoColor=white" alt="Mongoose" />
  <img src="https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white" alt="Zod" />
  <img src="https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white" alt="Cloudinary" />
  <img src="https://img.shields.io/badge/Resend-000000?style=flat-square&logoColor=white" alt="Resend" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  <img src="https://img.shields.io/badge/Render-46E3B7?style=flat-square&logo=render&logoColor=black" alt="Render" />
</p>

<p>
  <img src="client/public/og-image.png" alt="Taskflow workspace overview and project branding" width="100%" />
</p>

[Features](#-features) •
[Architecture](#-architecture) •
[Tech Stack](#-tech-stack) •
[Screenshots](#-screenshots) •
[Getting Started](#-getting-started)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Live Demo](#-live-demo)
- [Highlights](#-highlights)
- [Why I Built This](#-why-i-built-this)
- [Features](#-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#-folder-structure)
- [Screenshots](#-screenshots)
- [Lighthouse Scores](#-lighthouse-scores)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Overview](#-api-overview)
- [Authentication Flow](#-authentication-flow)
- [Database Schema](#database-schema)
- [State Management](#-state-management)
- [Performance](#-performance)
- [Security](#-security)
- [Accessibility](#-accessibility)
- [Engineering Decisions](#-engineering-decisions)
- [Error Handling](#-error-handling)
- [Available Scripts](#-available-scripts)
- [Deployment](#-deployment)
- [Testing](#-testing)
- [Challenges](#-challenges)
- [Lessons Learned](#-lessons-learned)
- [Future Improvements](#future-improvements)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)
- [Connect With Me](#-connect-with-me)

---

## 📖 Overview

Taskflow is a full-stack project management application for individuals and teams. Users organize work into private workspaces and projects, manage assigned tasks, discuss work in comments and review activity. Workspace membership controls access to shared resources.

|                      |                                                                      |
| -------------------- | -------------------------------------------------------------------- |
| **Type**             | Full-stack project management SaaS                                   |
| **Architecture**     | React SPA + Express REST API                                         |
| **Frontend**         | React, Vite, React Router, Tailwind CSS                              |
| **Backend**          | Node.js, Express                                                     |
| **Database**         | MongoDB, Mongoose                                                    |
| **State Management** | Redux Toolkit, RTK Query                                             |
| **Authentication**   | JWT access and refresh cookies, MongoDB sessions                     |
| **Validation**       | Zod on the server, React form validation on the client               |
| **Deployment**       | Vercel frontend, Render API, MongoDB Atlas intended database hosting |

---

## 🌐 Live Demo

### **Frontend**

[https://project-management-saas-three.vercel.app/](https://project-management-saas-three.vercel.app/)

### **Backend API**

[https://project-management-saas-vaet.onrender.com](https://project-management-saas-vaet.onrender.com) · [Health endpoint](https://project-management-saas-vaet.onrender.com/health)

The deployed frontend loaded successfully, and the backend health endpoint returned HTTP 200. Authenticated production verification also passed, covering login, session persistence, access-token refresh, logout, protected-route behavior, and the core application workflows, including workspace and member management, project lifecycle, task management, comments, activity, notifications, and profile/avatar updates.

CSRF request verification was confirmed through both the Render backend and the Vercel proxy: login requests without the required `X-Taskflow-Request: 1` header returned HTTP 403, while requests with the header but an invalid empty body returned HTTP 400 during request validation.

Hosting dashboard settings and MongoDB Atlas configuration have not been independently inspected.

---

## ⭐ Highlights

|                             |                           |                              |
| --------------------------- | ------------------------- | ---------------------------- |
| Full-stack SPA and REST API | JWT cookie authentication | Persistent sessions          |
| Workspace role permissions  | Project management        | Task assignment and tracking |
| Sortable task lists         | Task comments             | Workspace activity           |
| In-app notifications        | Global search             | RTK Query caching            |
| Image processing            | Responsive layouts        | Zod validation               |

---

## 💡 Why I Built This

Taskflow brings the engineering concerns of a collaborative application into one system. A task belongs to a project, a project belongs to a workspace, and each operation must respect the current user's membership and permissions.

The application connects these workflows through a separate browser client and REST API. Persistent sessions, relational references in MongoDB, transactional writes and a shared query cache provide concrete examples of the trade-offs involved in building and maintaining a full-stack application.

---

## ✨ Features

### 🔑 Authentication and Account Management

- **Register and log in** — Create an account or authenticate with email and password. Both operations create a session and set access and refresh cookies.
- **Current user** — The application requests `GET /api/v1/auth/me` on startup and initializes the Redux authentication state.
- **Logout** — Revoke the session identified by the refresh cookie and clear both cookies.
- **Password recovery** — Request a reset link by email. The server stores a SHA-256 hash of a random token with a 15-minute expiry and requests delivery through Resend.
- **Password reset** — Submit the token and a new password. The server checks expiry, saves the password and revokes active sessions in a transaction.
- **Password change** — Provide the current password and a different new password. Active sessions are revoked.
- **Email change** — Provide the current password and confirm the link sent to the new address. Confirmation revokes existing sessions.
- **Session handling** — Each login creates a session. Refresh requests verify the JWT and conditionally replace the stored token hash.

Passwords must be 8–64 characters with uppercase, lowercase, numeric and special characters. Protected requests check active sessions. Refresh tokens include a random identifier and rotate through a conditional session update.

### 🏢 Workspaces and Projects

- **Workspaces** — Create private workspaces with a globally unique generated slug, view an overview and update workspace settings.
- **Members** — View and search members. Owners can invite existing users, change roles and transfer ownership. Owners and admins can remove eligible members.
- **Invitations** — Recipients accept or decline through in-app notifications. Invitations expire after seven days. A scheduled job marks expired pending invitations every 15 minutes.
- **Workspace settings** — Owners can change the name and description, manage the logo or delete the workspace. Admins and members can leave. Owners must transfer ownership or delete the workspace.
- **Projects** — Members can create and view projects. Owners and admins can edit, archive, restore and delete them.
- **Archive behavior** — Archived projects remain readable. Task and comment mutations are blocked while archived.
- **Deletion** — Project deletion removes related tasks, comments and notifications in a transaction. Workspace deletion removes related records and queues its logo for retryable external deletion.

| Workspace role | Main permissions                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------- |
| `owner`        | Workspace settings, invitations, role changes, ownership transfer, deletion and member operations |
| `admin`        | Project management, removal of members with the `member` role, comment moderation                 |
| `member`       | Create projects, manage tasks in active projects, comment, leave workspace                        |

Ownership transfer updates the workspace owner reference and both membership roles in a transaction.

### ✅ Task Management

- **Task details** — Create, edit and delete tasks with a title, optional description, assignee and due date.
- **Status** — `todo`, `in_progress`, `in_review`, `done`.
- **Priority** — `low`, `medium`, `high`, `urgent`.
- **Assignment** — Assign a workspace member. Assigning another user generates a notification.
- **Filtering** — Filter by status, priority and assignee, including `unassigned`. Workspace-wide tasks also support a project filter.
- **Search and sorting** — Search titles and descriptions. Sort by `position`, `createdAt`, `dueDate`, `priority` or `title` in ascending or descending order. Priority sorting uses stored strings.
- **Drag and drop** — Reorder a vertical project task list with pointer or keyboard controls. Status changes use task editing. The current interface does not support dragging between status columns.
- **Permissions** — Workspace members can manage tasks in active projects. The server checks assignee membership and project archive state.

#### Task ordering

New tasks receive a numeric position spaced by 1,000. A move sends `beforeTaskId` to the position endpoint. The server calculates a midpoint between neighbors, half the first position when moving to the beginning, or the last position plus 1,000 when moving to the end. The client updates its list immediately and restores the previous list if the request fails.

Reordering is available with no active filters and position ascending. A project revision write serializes creation and moves. Small gaps and collisions trigger position normalization.

```mermaid
sequenceDiagram
    participant UI as Task list
    participant API as Express
    participant S as Task service
    participant DB as MongoDB
    UI->>UI: Reorder locally
    UI->>API: PATCH /api/v1/tasks/:taskId/position
    API->>S: Authenticate and validate beforeTaskId
    S->>DB: Check project, membership and neighbors
    S->>DB: Transaction: update position and create activity
    DB-->>S: Commit
    S-->>UI: Updated task
    Note over UI: Restore previous list if request fails
```

### 🤝 Collaboration

- **Comments** — Add and edit your own task comments. Authors, workspace owners and admins can delete comments in active projects. Content is limited to 2,000 characters.
- **Activity feed** — Review workspace, project, task, comment and membership events. Links lead to the relevant resource where available.
- **Notifications** — View all or unread notifications, mark one or all as read and delete individual notifications. Invitation notifications include accept and decline actions.
- **Global search** — Search accessible workspaces, projects, tasks, members and comments. Results are grouped and limited to five per resource type. Input is debounced by 400 ms.

Notifications are fetched through the API. No WebSocket or explicit polling transport is implemented.

### 🖼️ User Profile and Media

- **Profile** — Update name and email, view account details, upload or remove an avatar.
- **Workspace logo** — Owners can upload or remove a logo.
- **Image validation** — Multer accepts one JPEG, PNG or WebP file up to 2 MiB. File signatures are checked before decoding.
- **Processing** — Sharp limits input to 16 million pixels, rotates according to image orientation, crops to 512 × 512 and encodes WebP.
- **Storage** — Cloudinary stores processed images. MongoDB stores the URL and public ID. Replacement and removal queue old assets for retryable deletion. Failed uploads attempt cleanup and queue a retry when possible.

---

<a id="tech-stack"></a>
## 🛠️ Tech Stack

### Frontend

| Technology                        | Purpose                                             |
| --------------------------------- | --------------------------------------------------- |
| React 19, Vite 8                  | SPA rendering and build tooling                     |
| React Router DOM 7                | Nested routes and navigation                        |
| Redux Toolkit 2, RTK Query        | Authentication state and server data caching        |
| Tailwind CSS 4                    | Responsive styling and design tokens                |
| shadcn-style components, Base UI  | Reusable dialogs, menus, selects and other controls |
| Lucide React                      | Icons                                               |
| dnd-kit                           | Task list sorting                                   |
| react-easy-crop                   | Image cropping                                      |
| next-themes                       | Light, dark and system appearance                   |
| React state and custom validators | Form handling and client-side feedback              |

The UI components use Base UI primitives. Radix UI is not the active primitive implementation.

### Backend

| Technology                       | Purpose                                                |
| -------------------------------- | ------------------------------------------------------ |
| Node.js, Express 5               | HTTP API                                               |
| MongoDB, Mongoose 9              | Documents, indexes, queries and transactions           |
| jsonwebtoken, bcrypt             | JWT signing and verification, password hashing         |
| Zod                              | Request and environment validation                     |
| Multer, file-type, Sharp         | Upload handling, signature checks and image processing |
| Helmet, CORS, express-rate-limit | HTTP headers, origin policy and request limits         |
| Cloudinary, Resend               | Image storage and password-reset email requests        |
| node-cron                        | Invitation expiration job                              |

### Infrastructure

| Service       | Role                                        |
| ------------- | ------------------------------------------- |
| Vercel        | Frontend hosting and API rewrites           |
| Render        | Backend deployment URL configured in Vercel |
| MongoDB Atlas | Intended hosted database                    |
| Cloudinary    | Image storage                               |
| Resend        | Password-reset email                        |

---

<a id="architecture"></a>
## 🏗️ Architecture

The browser uses relative API URLs. Vercel forwards `/api/*` to the backend and serves the SPA for client routes. Express controllers delegate business rules to services, which use repositories and Mongoose models for persistence.

```mermaid
flowchart LR
    B[Browser] --> R[React Router and UI]
    R --> Q[Redux Toolkit / RTK Query]
    Q --> V[Vercel API rewrite]
    V --> E[Express]
    E --> M[Authentication and validation]
    M --> C[Controllers]
    C --> S[Services]
    S --> P[Repositories]
    P --> O[Mongoose]
    O --> D[(MongoDB)]
    S --> I[Cloudinary]
    S --> RZ[Resend]
```

### Authorization Layers

The `protect` middleware verifies the access cookie and checks the active session and user. Services resolve the resource's workspace and check membership and operation-specific roles.

```mermaid
flowchart TD
    A[Protected request] --> B{Valid access JWT and user?}
    B -- No --> U[401]
    B -- Yes --> C[Resolve resource and workspace]
    C --> D{Workspace membership?}
    D -- No --> F[403]
    D -- Yes --> E{Role permits operation?}
    E -- No --> F
    E -- Yes --> G[Execute service operation]
```

Resource lookups can return 404 and validation can return 400 before the permission check. Notifications are scoped to their recipient.

### Task Workflow

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API
    participant S as Task service
    participant D as MongoDB
    C->>A: POST project tasks
    A->>A: Authenticate and validate
    A->>S: Create task
    S->>D: Check project and membership
    S->>D: Transaction: task and activity
    opt Assigned to another user
        S->>D: Create notification in transaction
    end
    S->>D: Commit
    A-->>C: 201 Created
```

### Database Relationships

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    USER ||--o{ WORKSPACE_MEMBER : joins
    WORKSPACE ||--o{ WORKSPACE_MEMBER : contains
    USER ||--o{ WORKSPACE : owner_reference
    WORKSPACE ||--o{ WORKSPACE_INVITATION : has
    WORKSPACE ||--o{ PROJECT : contains
    PROJECT ||--o{ TASK : contains
    USER o|--o{ TASK : assigned
    TASK ||--o{ COMMENT : has
    USER ||--o{ COMMENT : authors
    WORKSPACE ||--o{ ACTIVITY : records
    USER ||--o{ ACTIVITY : performs
    WORKSPACE ||--o{ NOTIFICATION : relates
    USER ||--o{ NOTIFICATION : receives
```

References are maintained by application code. MongoDB does not enforce foreign keys.

See [Architecture](docs/ARCHITECTURE.md) for request handling, transaction boundaries and deployment routing. The [technical audit](docs/TASKFLOW_TECHNICAL_AUDIT.md) and [remediation report](docs/REMEDIATION_REPORT.md) retain historical findings and verification notes.

---

## 📁 Folder Structure

```text
project-management-saas/
├── client/
│   ├── public/                  # Social image, favicon, robots and sitemap
│   ├── src/
│   │   ├── components/          # Layouts, feedback, SEO and UI primitives
│   │   ├── constants/           # Options, navigation and metadata
│   │   ├── features/            # Domain APIs and feature components
│   │   ├── hooks/               # Shared workflow hooks
│   │   ├── pages/               # Public, auth and user screens
│   │   ├── redux/               # Store and shared API slice
│   │   ├── routes/              # Browser routes and protection
│   │   ├── utils/               # Formatting and image cropping
│   │   ├── validations/         # Client password checks
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/             # Environment and provider configuration
│   │   ├── controllers/        # HTTP request and response handling
│   │   ├── database/           # MongoDB connection
│   │   ├── jobs/               # Invitation expiration
│   │   ├── middlewares/        # Auth, validation, uploads and errors
│   │   ├── models/             # Mongoose schemas
│   │   ├── repositories/       # Persistence queries
│   │   ├── routes/             # Registered API routes
│   │   ├── services/           # Business rules and transactions
│   │   ├── utils/              # Errors, responses and helpers
│   │   ├── validators/         # Zod request schemas
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
├── docs/
├── LICENSE
└── README.md
```

Both applications have their own `package-lock.json` and ESLint configuration.

---

## 📸 Screenshots

### Desktop

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/desktop/desktop-home.png" alt="Desktop Home" width="100%">
      <br><sub><b>Home</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/desktop/desktop-login.png" alt="Desktop Login" width="100%">
      <br><sub><b>Login</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-register.png" alt="Desktop Register" width="100%">
      <br><sub><b>Register</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-dashboard.png" alt="Desktop Dashboard" width="100%">
      <br><sub><b>Dashboard</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-workspace.png" alt="Desktop Workspace" width="100%">
      <br><sub><b>Workspace</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-workspace-settings.png" alt="Desktop Workspace Settings" width="100%">
      <br><sub><b>Workspace Settings</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-projects.png" alt="Desktop Projects" width="100%">
      <br><sub><b>Projects</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-task-board.png" alt="Desktop Task Board" width="100%">
      <br><sub><b>Task Board</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-task-details.png" alt="Desktop Task Details" width="100%">
      <br><sub><b>Task Details</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-activity.png" alt="Desktop Activity" width="100%">
      <br><sub><b>Activity</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-members.png" alt="Desktop Members" width="100%">
      <br><sub><b>Members</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop/desktop-notifications.png" alt="Desktop Notifications" width="100%">
      <br><sub><b>Notifications</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="docs/screenshots/desktop/desktop-profile.png" alt="Desktop Profile" width="50%">
      <br><sub><b>Profile</b></sub>
    </td>
  </tr>
</table>

---

### Mobile

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/mobile/mobile-home.png" alt="Mobile Home" width="100%">
      <br><sub><b>Home</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/mobile/mobile-login.png" alt="Mobile Login" width="100%">
      <br><sub><b>Login</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-register.png" alt="Mobile Register" width="100%">
      <br><sub><b>Register</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-dashboard.png" alt="Mobile Dashboard" width="100%">
      <br><sub><b>Dashboard</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-workspace.png" alt="Mobile Workspace" width="100%">
      <br><sub><b>Workspace</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-workspace-settings.png" alt="Mobile Workspace Settings" width="100%">
      <br><sub><b>Workspace Settings</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-projects.png" alt="Mobile Projects" width="100%">
      <br><sub><b>Projects</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-task-board.png" alt="Mobile Task Board" width="100%">
      <br><sub><b>Task Board</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-task-details.png" alt="Mobile Task Details" width="100%">
      <br><sub><b>Task Details</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-activity.png" alt="Mobile Activity" width="100%">
      <br><sub><b>Activity</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-members.png" alt="Mobile Members" width="100%">
      <br><sub><b>Members</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/mobile/mobile-notifications.png" alt="Mobile Notifications" width="100%">
      <br><sub><b>Notifications</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="docs/screenshots/mobile/mobile-profile.png" alt="Mobile Profile" width="50%">
      <br><sub><b>Profile</b></sub>
    </td>
  </tr>
</table>

---

## 🏆 Lighthouse Scores

Measured on the deployed production build.

| Metric              | 🖥️ Desktop | 📱 Mobile |
| ------------------- | ---------: | --------: |
| ⚡ Performance      |    **100** |    **99** |
| ♿ Accessibility    |    **100** |   **100** |
| ✅ Best Practices   |    **100** |   **100** |
| 🔍 SEO              |    **100** |   **100** |
| 🤖 Agentic Browsing |    **2/4** |   **2/4** |

These results were supplied from the latest production audit and were not independently rerun.

The public landing page includes title and description metadata, Open Graph and Twitter cards, a canonical URL and SoftwareApplication structured data. `client/public/robots.txt` and `client/public/sitemap.xml` identify the public site. Private routes receive client-side noindex directives. The Open Graph image dimensions are 2400 × 1260.

## 🚀 Getting Started

### Prerequisites

- Node.js and npm. Node 22.14.0 and npm 10.9.2 were used for verification. The repository includes an `.nvmrc` for Node 22.14.0.
- MongoDB with transaction support, such as an Atlas replica set.
- Cloudinary credentials and a Resend API key for server startup.

### Clone the repository

```bash
git clone https://github.com/adarshdhauni/project-management-saas.git
cd project-management-saas
```

### Install dependencies

From the repository root, install each application separately.

```bash
cd server
npm ci
cd ../client
npm ci
```

### Configure environment variables

Copy `server/.env.example` to `server/.env` and replace the placeholders with your own values. The server validates required settings at startup. Use a transaction-capable database URI and configure database network access for the server. Optionally copy `client/.env.example` to `client/.env` to change the local API proxy target.

### Start the development servers

From the repository root, start the API in one terminal.

```bash
cd server
npm run dev
```

In another terminal, start the client.

```bash
cd client
npm run dev
```

Vite serves the client at http://localhost:5173 and proxies `/api` to http://localhost:5000 by default. Set `API_PROXY_TARGET` in `client/.env` to override the target. Development cookies use `SameSite=Lax` without `Secure` for local HTTP.

### Build the frontend for production

```bash
cd client
npm run build
```

### Preview the production build

```bash
cd client
npm run preview
```

Vite preview uses the same local API proxy as the development server. Vercel rewrites apply only on Vercel.

---

## 🔧 Environment Variables

| Variable                   | Application | Description                                        | Required |
| -------------------------- | ----------- | -------------------------------------------------- | -------- |
| `NODE_ENV`                 | Server      | `development`, `production` or `test`              | Yes      |
| `PORT`                     | Server      | HTTP port, default 5000                            | No       |
| `MONGODB_URI`              | Server      | MongoDB connection URI                             | Yes      |
| `BCRYPT_SALT_ROUNDS`       | Server      | Validated 10–15, default 12; used for hashing      | No       |
| `JWT_ACCESS_SECRET`        | Server      | Access JWT signing secret, at least 32 characters  | Yes      |
| `JWT_REFRESH_SECRET`       | Server      | Refresh JWT signing secret, at least 32 characters | Yes      |
| `ACCESS_TOKEN_EXPIRES_IN`  | Server      | Access JWT and cookie duration                     | Yes      |
| `REFRESH_TOKEN_EXPIRES_IN` | Server      | Refresh JWT and cookie duration                    | Yes      |
| `CLIENT_URL`               | Server      | Allowed frontend origin and reset link base        | Yes      |
| `RESEND_API_KEY`           | Server      | Resend API key                                     | Yes      |
| `CLOUDINARY_CLOUD_NAME`    | Server      | Cloudinary cloud name                              | Yes      |
| `CLOUDINARY_API_KEY`       | Server      | Cloudinary API key                                 | Yes      |
| `CLOUDINARY_API_SECRET`    | Server      | Cloudinary API secret                              | Yes      |

Vite consumes optional `API_PROXY_TARGET` from the client environment for development and preview. Production rewrites are configured in `client/vercel.json`.

### Example `server/.env`

```dotenv
NODE_ENV=development
PORT=5000
MONGODB_URI=<mongodb-connection-uri>
BCRYPT_SALT_ROUNDS=12
JWT_ACCESS_SECRET=<unique-access-secret-at-least-32-characters>
JWT_REFRESH_SECRET=<different-refresh-secret-at-least-32-characters>
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
RESEND_API_KEY=<resend-api-key>
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<cloudinary-api-key>
CLOUDINARY_API_SECRET=<cloudinary-api-secret>
```

The durations above are examples. In production set `NODE_ENV=production` and use the deployed frontend origin for `CLIENT_URL`. Keep secrets out of version control.

---

## 🔌 API Overview

Application endpoints are mounted under `/api/v1`. Requests and responses use JSON except for multipart image uploads. Protected routes require the access cookie. The refresh endpoint uses the refresh cookie.

Successful responses generally contain `success`, `message` and `data`. Errors contain `success: false`, `message` and `errors`. Mutating requests require `X-Taskflow-Request: 1`, supplied by the shared client base query.

### Authentication

| Method | Endpoint                       | Description                               | Authentication            |
| ------ | ------------------------------ | ----------------------------------------- | ------------------------- |
| POST   | `/api/v1/auth/register`        | Register and create session               | Public                    |
| POST   | `/api/v1/auth/login`           | Authenticate and create session           | Public                    |
| POST   | `/api/v1/auth/refresh-token`   | Refresh cookies                           | Active refresh session    |
| GET    | `/api/v1/auth/me`              | Retrieve current user                     | Access cookie             |
| POST   | `/api/v1/auth/logout`          | Revoke supplied session and clear cookies | Refresh cookie if present |
| POST   | `/api/v1/auth/forgot-password` | Request reset email                       | Public                    |
| POST   | `/api/v1/auth/reset-password`  | Reset password and revoke sessions        | Valid reset token         |

Registration accepts `name`, `email`, `password`. Login accepts `email`, `password`. Forgot password accepts `email`. Reset accepts `token`, `password`.

### Users and Profiles

| Method | Endpoint                        | Description                                        | Authorization |
| ------ | ------------------------------- | -------------------------------------------------- | ------------- |
| PATCH  | `/api/v1/users/me`              | Update name or email                               | Current user  |
| POST   | `/api/v1/users/verify-email`    | Confirm pending email using a token                | Public token  |
| PATCH  | `/api/v1/users/avatar`          | Upload multipart `avatar`                          | Current user  |
| DELETE | `/api/v1/users/avatar`          | Remove avatar                                      | Current user  |
| PATCH  | `/api/v1/users/change-password` | Change password using `oldPassword`, `newPassword` | Current user  |

### Workspaces

| Method | Endpoint                                             | Description                          | Authorization   |
| ------ | ---------------------------------------------------- | ------------------------------------ | --------------- |
| POST   | `/api/v1/workspaces`                                 | Create workspace                     | Authenticated   |
| GET    | `/api/v1/workspaces`                                 | List own workspaces                  | Authenticated   |
| GET    | `/api/v1/workspaces/:workspaceId`                    | Get workspace                        | Member          |
| PATCH  | `/api/v1/workspaces/:workspaceId`                    | Update settings                      | Owner           |
| DELETE | `/api/v1/workspaces/:workspaceId`                    | Delete workspace and related records | Owner           |
| GET    | `/api/v1/workspaces/:workspaceId/overview`           | Counts and recent projects/activity  | Member          |
| GET    | `/api/v1/workspaces/:workspaceId/membership`         | Get current membership               | Member          |
| DELETE | `/api/v1/workspaces/:workspaceId/leave`              | Leave workspace                      | Admin or member |
| PATCH  | `/api/v1/workspaces/:workspaceId/transfer-ownership` | Transfer role using `memberId`       | Owner           |
| PATCH  | `/api/v1/workspaces/:workspaceId/logo`               | Upload multipart `logo`              | Owner           |
| DELETE | `/api/v1/workspaces/:workspaceId/logo`               | Remove logo                          | Owner           |

Create accepts `name` (3–100 characters) and optional `description` (up to 500). Logo changes use dedicated routes.

### Workspace Members and Invitations

| Method | Endpoint                                              | Description              | Authorization                  |
| ------ | ----------------------------------------------------- | ------------------------ | ------------------------------ |
| POST   | `/api/v1/workspaces/:workspaceId/invite`              | Invite registered user   | Owner                          |
| GET    | `/api/v1/workspaces/invitations`                      | List pending invitations | Current user                   |
| POST   | `/api/v1/workspaces/invitations/:invitationId/accept` | Accept invitation        | Invited user                   |
| POST   | `/api/v1/workspaces/invitations/:invitationId/reject` | Reject invitation        | Invited user                   |
| GET    | `/api/v1/workspaces/:workspaceId/members`             | List members             | Member                         |
| PATCH  | `/api/v1/workspaces/:workspaceId/members/:memberId`   | Update role              | Owner                          |
| DELETE | `/api/v1/workspaces/:workspaceId/members/:memberId`   | Remove member            | Owner or admin removing member |

Invite with `email` and optional `role` (`admin` or `member`). Role updates accept the same values. Member lists accept `page`, `limit` and `search`. Invitation responses also work through notifications.

### Projects

| Method | Endpoint                                   | Description                        | Authorization  |
| ------ | ------------------------------------------ | ---------------------------------- | -------------- |
| POST   | `/api/v1/workspaces/:workspaceId/projects` | Create project                     | Member         |
| GET    | `/api/v1/workspaces/:workspaceId/projects` | List projects                      | Member         |
| GET    | `/api/v1/projects/:projectId`              | Get project                        | Member         |
| PATCH  | `/api/v1/projects/:projectId`              | Update active project              | Owner or admin |
| DELETE | `/api/v1/projects/:projectId`              | Delete project, tasks and comments | Owner or admin |
| PATCH  | `/api/v1/projects/:projectId/archive`      | Archive project                    | Owner or admin |
| PATCH  | `/api/v1/projects/:projectId/restore`      | Restore project                    | Owner or admin |

Project bodies support `name`, `description`, `color` and `icon`. Name is required on creation, 3–100 characters. Description is limited to 500. Listing accepts `page`, `limit`, `search` and `archived` (`true` or `false`).

### Tasks

| Method | Endpoint                                | Description              | Authorization          |
| ------ | --------------------------------------- | ------------------------ | ---------------------- |
| POST   | `/api/v1/projects/:projectId/tasks`     | Create task              | Member, active project |
| GET    | `/api/v1/projects/:projectId/tasks`     | List project tasks       | Member                 |
| GET    | `/api/v1/workspaces/:workspaceId/tasks` | List workspace tasks     | Member                 |
| GET    | `/api/v1/tasks/:taskId`                 | Get task                 | Member                 |
| PATCH  | `/api/v1/tasks/:taskId`                 | Update task              | Member, active project |
| DELETE | `/api/v1/tasks/:taskId`                 | Delete task and comments | Member, active project |
| PATCH  | `/api/v1/tasks/:taskId/position`        | Reorder task             | Member, active project |

Create accepts required `title` (3–200 characters) and optional description (up to 5,000), status, priority, assignee and due date. Updates permit null assignee or due date. Move accepts `beforeTaskId` as an ID or null.

Lists accept `page`, `limit`, `status`, `priority`, `assignee`, `search`, `sortBy`, `sortOrder`. Workspace lists also accept `projectId`. Defaults are page 1 and limit 20, with limit at most 100. Project tasks default to position ascending and workspace tasks to creation time descending.

### Comments

| Method | Endpoint                         | Description    | Authorization                          |
| ------ | -------------------------------- | -------------- | -------------------------------------- |
| POST   | `/api/v1/tasks/:taskId/comments` | Create comment | Member, active project                 |
| GET    | `/api/v1/tasks/:taskId/comments` | List comments  | Member                                 |
| GET    | `/api/v1/comments/:commentId`    | Get comment    | Member                                 |
| PATCH  | `/api/v1/comments/:commentId`    | Edit comment   | Author, member, active project         |
| DELETE | `/api/v1/comments/:commentId`    | Delete comment | Author, owner or admin, active project |

Create and update use `content` (1–2,000 characters). Lists accept `page`, `limit` and optional `commentId` to locate the comment's page.

### Activities

| Method | Endpoint                                     | Description                | Authorization |
| ------ | -------------------------------------------- | -------------------------- | ------------- |
| GET    | `/api/v1/workspaces/:workspaceId/activities` | List newest activity first | Member        |

Accepts `page` and `limit` (default 20, maximum 100).

### Notifications

| Method | Endpoint                                     | Description         | Authorization |
| ------ | -------------------------------------------- | ------------------- | ------------- |
| GET    | `/api/v1/notifications`                      | List notifications  | Recipient     |
| PATCH  | `/api/v1/notifications/read-all`             | Mark all read       | Recipient     |
| GET    | `/api/v1/notifications/:notificationId`      | Get notification    | Recipient     |
| PATCH  | `/api/v1/notifications/:notificationId/read` | Mark read           | Recipient     |
| DELETE | `/api/v1/notifications/:notificationId`      | Delete notification | Recipient     |

List parameters include `page`, `limit` and optional `read` (`true` or `false`).

### Global Search

| Method | Endpoint         | Description                          | Authorization |
| ------ | ---------------- | ------------------------------------ | ------------- |
| GET    | `/api/v1/search` | Search accessible resources with `q` | Authenticated |

`q` must contain 2–100 characters after trimming.

### Operational Endpoints

| Method | Endpoint  | Description           | Authentication |
| ------ | --------- | --------------------- | -------------- |
| GET    | `/`       | API running message   | Public         |
| GET    | `/health` | Basic health response | Public         |

The health endpoint does not check database readiness. Common responses include 200, 201, 400, 401, 403, 404, 409, 410, 413, 429 and 500.

---

## 🔑 Authentication Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Auth API
    participant D as MongoDB
    B->>A: Register or login
    A->>D: Create user or verify password
    A->>A: Sign access and refresh JWTs
    A->>D: Store session with refresh hash
    A-->>B: User and HTTP-only cookies
    B->>A: GET /api/v1/auth/me
    A->>A: Verify access JWT
    A->>D: Load user
    A-->>B: Current user
    B->>A: Protected request
    A-->>B: 401 if access invalid
    B->>A: POST /api/v1/auth/refresh-token
    A->>A: Verify refresh JWT
    A->>D: Match active session and replace hash
    A-->>B: New cookies
    B->>A: Retry original request
```

Access tokens carry the user ID, email and session ID. Refresh tokens carry the user ID, session ID and a random identifier. Cookies are HTTP-only. Production uses `SameSite=None` and `Secure`, while local development uses `SameSite=Lax` without `Secure`. Lifetimes come from environment variables.

The refresh update matches the current hash, user, session ID, expiration and revocation state. The first successful rotation wins. A replay is rejected without revoking the newly rotated session. Protected requests check session state, so logout and password changes invalidate access immediately.

---

<a id="database-schema"></a>
## 🗄️ Database Schema

All domain models and the media-cleanup outbox model use timestamps. Workspace and project documents also carry hidden mutation revisions used for transaction coordination.

| Model                 | Important fields and constraints                                                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `User`                | `name` 2–50, unique lowercase `email`, hidden `password`, hidden reset and pending-email verification fields, `avatar`, `avatarPublicId` |
| `Session`             | `user` → User, `refreshTokenHash`, `expiresAt`, `revokedAt` default null, `lastUsedAt`                                                   |
| `Workspace`           | `name` 3–100, unique `slug`, `description` up to 500, `logo`, `logoPublicId`, `owner` → User, `visibility` private                       |
| `WorkspaceMember`     | `workspace` → Workspace, `user` → User, `role` owner/admin/member, `invitedBy` → User                                                    |
| `WorkspaceInvitation` | `workspace`, `email`, `role` admin/member, `invitedBy`, `status` pending/accepted/rejected/expired, `expiresAt`                          |
| `Project`             | `workspace`, `name` 3–100, `description` up to 500, `color`, `icon`, `archivedAt`, `createdBy`, `taskOrderRevision`                      |
| `Task`                | `project`, `title` 3–200, `description` up to 5,000, `status`, `priority`, `assignee`, `createdBy`, `dueDate`, numeric `position`        |
| `Comment`             | `task` → Task, `user` → User, `content` 1–2,000                                                                                          |
| `Activity`            | `workspace`, `user`, `action`, `entityType`, `entityId`, mixed `metadata`                                                                |
| `MediaCleanup`        | Unique `publicId`, `nextAttemptAt`, `leaseUntil`, `attempts` for retrying external image deletion                                        |
| `Notification`        | `recipient`, `actor`, `workspace`, `type`, `entityType`, `entityId`, mixed `metadata`, `read` default false                              |

Task status defaults to `todo` and priority to `medium`. Optional assignee and due date default to null. Activity and notification entity types include Workspace, Project, Task, Comment and WorkspaceMember. Their entity IDs are generic references.

### Indexes and consistency

- Unique user email and workspace slug.
- Unique `WorkspaceMember` index on `{ workspace: 1, user: 1 }`.
- Unique project index on `{ workspace: 1, name: 1 }`.
- Partial unique invitation index on workspace, email and status for pending invitations.
- Session TTL index on `expiresAt` with `expireAfterSeconds: 0`.
- Task indexes on project/status, project/position and project/createdAt.
- Activity indexes on workspace/createdAt and entityType/entityId.
- Notification index on recipient/read/createdAt.

Transactions group related writes for workspace creation, membership changes, project and task mutations, comments and password changes. Cascades are explicit service operations. Workspace-level mutations share a workspace write boundary, while task and comment mutations share a project write boundary with deletion. Transient conflicts are retried by `withTransaction`. External image storage cannot participate in MongoDB transactions.

---

## 🧠 State Management

The store in `client/src/redux/store/store.js` registers the authentication reducer and a shared RTK Query API reducer and middleware.

- **Redux authentication slice** — Stores `user`, `isAuthenticated` and `isInitialized`. The initializer retrieves the current user, and protected routes redirect unauthenticated users.
- **RTK Query** — Feature modules inject endpoints into one API slice. `fetchBaseQuery` uses the relative base URL and includes cookie credentials.
- **Refresh synchronization** — An async mutex coordinates refresh attempts after 401 responses within the current browser runtime. Login, registration and refresh endpoints are excluded from automatic refresh.
- **Cache tags** — `User`, `Workspace`, `WorkspaceMember`, `Project`, `Task`, `Comment`, `Activity`, `Notification`. Mutations invalidate relevant tags, causing subscribed queries to refetch.
- **Local state** — Forms, dialogs, crop controls and accumulated task pages use React state. Task reordering uses a local optimistic list and rollback.
- **URL state** — Search, filters and sorting are reflected in query parameters on project and task screens.

The mutex does not coordinate separate tabs. A failed refresh returns the original error. Broad cache tags and locally copied task pages can require additional synchronization.

---

## ⚡ Performance

| Implementation                              | Location                                                       |
| ------------------------------------------- | -------------------------------------------------------------- |
| Lazy route and dialog imports               | `client/src/routes/Router.jsx` and page components             |
| Query caching and invalidation              | `client/src/redux/api/apiSlice.js`                             |
| Debounced search                            | `GlobalSearchDialog.jsx` and task pages                        |
| Page-based lists                            | Project, task, comment, activity and notification repositories |
| Compound indexes                            | `server/src/models/`                                           |
| Selective fields, population and lean reads | Backend repositories                                           |
| Image resizing and WebP encoding            | `server/src/services/image-processing.service.js`              |
| Response compression                        | `server/src/app.js`                                            |
| Bundle visualization                        | `client/vite.config.js`                                        |

Search uses regex and aggregation pipelines. Large collections and deep offset pagination may require additional indexing or query changes. No production latency or throughput measurements are documented.

---

## 🔒 Security

### Backend

- bcrypt hashes passwords in a Mongoose pre-save hook using `BCRYPT_SALT_ROUNDS`.
- JWTs are verified using configured access and refresh secrets.
- Refresh tokens are hashed with SHA-256 in session documents.
- Session expiry and revocation are checked during refresh.
- Zod validates request bodies, parameters and query values.
- Services check workspace membership and roles.
- Helmet sets API security headers.
- CORS permits the configured frontend origin with credentials. Localhost ports 5173 and 4173 are additionally permitted outside production.
- A global limiter allows 500 requests per 15-minute window.
- JSON and URL-encoded bodies are limited to 10 KB.
- Uploads have MIME, signature, size and pixel checks.

### Limitations

Unsafe methods require a custom request header and pass the CORS allowlist. Login, registration, password and verification endpoints have additional rate limits. Task and member search terms are escaped before regex use. Email changes require the current password and confirmation. Rate limits use process-local storage. The unused `express-mongo-sanitize` and `hpp` dependencies were removed. Request schemas validate input and repositories construct query objects explicitly.

### Frontend

React escapes ordinary text interpolation. Tokens are held in HTTP-only cookies. Client-side route guards and role-aware controls assist navigation, while the API enforces permissions.

---

## ♿ Accessibility

- Semantic headings, navigation, forms, links and buttons are used across pages.
- Form labels, `aria-invalid` and some `aria-describedby` associations support input feedback.
- Base UI provides dialog, menu, select and popover primitives.
- Task drag handles have accessible names and keyboard sensors.
- UI controls include focus-visible styling and icon buttons often have labels.
- Mobile workspace navigation uses a sheet. Layouts adapt with Tailwind breakpoints.
- Search includes live feedback, and CSS includes reduced-motion rules.

Full keyboard, screen-reader and contrast conformance have not been independently verified.

---

## 🧭 Engineering Decisions

### Deliberate state management

Redux holds identity, RTK Query manages server responses and local state handles transient UI interactions. This keeps form edits local while allowing shared queries to be reused.

### Server-side authorization

Workspace membership is checked in services after resolving the resource. Repeated checks require care when permissions change across operations.

### Layered backend architecture

Routes and controllers handle HTTP concerns, services enforce business rules, and repositories encapsulate Mongoose queries. The extra boundaries make transactions and permission checks easier to locate.

### Session-backed refresh

HTTP-only cookies reduce direct JavaScript access to tokens. Persistent sessions permit immediate revocation through a database check on protected requests, at the cost of an additional lookup.

### Transactional writes

Related resource changes and activity records often share a transaction. This requires a compatible MongoDB deployment and makes the main operation depend on related writes succeeding.

### Sparse task positions

Midpoint positions usually allow a reorder to update one task. Project revision writes serialize moves and creation, and normalization handles small gaps and collisions. Large lists may require a full position rewrite.

### Image processing

Server-side WebP conversion produces consistent image dimensions. Cloudinary storage requires compensating cleanup when database writes fail.

### Independent deployment

The SPA and API can be deployed separately. The Vercel rewrite provides a browser-facing API path, while local development needs equivalent routing.

---

## 🚨 Error Handling

`ApiError` represents expected failures. Async handlers forward rejected promises to the centralized Express error middleware.

| Status | Typical cause                     |
| ------ | --------------------------------- |
| 400    | Invalid input, ID or operation    |
| 401    | Missing or invalid authentication |
| 403    | Insufficient workspace permission |
| 404    | Missing resource or route         |
| 409    | Duplicate or conflicting state    |
| 410    | Expired invitation                |
| 413    | Upload size limit                 |
| 429    | Rate limit                        |
| 500    | Unexpected server failure         |

Zod errors include field messages. Duplicate keys and Mongoose cast errors receive specific handling. Development responses can include a stack trace.

The client uses RTK Query error state and mutation `.unwrap()` calls for feedback. Toasts, skeletons, empty states and retry controls cover common request states. Workspace membership failures show an access-denied page, while missing workspaces redirect to the dashboard.

---

## 📜 Available Scripts

### Client (`/client`)

| Script     | Command          | Description              |
| ---------- | ---------------- | ------------------------ |
| `dev`      | `vite`           | Start development server |
| `build`    | `vite build`     | Build production assets  |
| `lint`     | `eslint .`       | Run lint checks          |
| `lint:fix` | `eslint . --fix` | Apply lint fixes         |
| `preview`  | `vite preview`   | Preview built assets     |

### Server (`/server`)

| Script     | Command                                                                                                 | Description                         |
| ---------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `dev`      | `node --watch src/server.js`                                                                            | Restart the API when source changes |
| `test`     | `node --test test/security.test.js test/auth.test.js test/integration.test.js test/concurrency.test.js` | Run server tests                    |
| `start`    | `node src/server.js`                                                                                    | Start API                           |
| `lint`     | `eslint .`                                                                                              | Run lint checks                     |
| `lint:fix` | `eslint . --fix`                                                                                        | Apply lint fixes                    |

---

## 🚀 Deployment

| Component   | Configuration                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| Frontend    | Vercel configuration in `client/vercel.json`; set root `client`, build `npm run build`, output `dist` |
| Backend     | Render deployment URL; suggested root `server`, start `npm run start`                                 |
| Database    | MongoDB Atlas or another transaction-capable MongoDB deployment                                       |
| API routing | `client/vercel.json` rewrites `/api/*` to the Render URL                                              |
| SPA routing | Vercel fallback to `/index.html`                                                                      |

The Vercel rewrite configuration is checked in. The deployed frontend loaded successfully, and the backend health endpoint returned HTTP 200. Authenticated production workflows were manually verified, including login, session persistence, access-token refresh, logout, protected-route behavior, workspace and member management, project lifecycle, task management, comments, activity, notifications, and profile/avatar updates.

```mermaid
flowchart LR
    B[Browser] --> V[Vercel]
    V -->|API rewrite| R[Render Express API]
    R --> M[(MongoDB)]
    R --> C[Cloudinary]
    R --> E[Resend]
```

Set the server environment variables in the hosting dashboard. Use the exact frontend origin for `CLIENT_URL`. The production cookie configuration uses `Secure`, `HttpOnly`, and `SameSite=None` attributes. Cookie behavior was checked during authenticated browser testing.

CSRF request verification was confirmed through both the Render backend and the Vercel proxy. Login requests without the required `X-Taskflow-Request: 1` header returned HTTP 403. Requests containing the header but an invalid empty body returned HTTP 400 during request validation.

Hosting dashboard settings and MongoDB Atlas configuration have not been independently inspected. No Render infrastructure manifest is included.

---

## 🧪 Testing

Run `npm test` from `server`. The Node.js test runner covers JWT uniqueness, regex escaping, HTTP CSRF/CORS boundaries and refresh rotation with a mocked session repository. The API integration and concurrency suites are opt-in and are skipped without `TEST_MONGODB_URI`.

For integration tests, supply a local unauthenticated MongoDB replica set. The suites create and drop their own uniquely named test databases and mock email and Cloudinary delivery. Example in PowerShell, with a local replica set already running:

```powershell
$env:TEST_MONGODB_URI="mongodb://127.0.0.1:27017/?replicaSet=rs0"
npm test
Remove-Item Env:TEST_MONGODB_URI
```

Run `npm run lint` in each application and `npm run build` in `client`. The last verification passed both lint commands with zero errors or warnings and built the client. The default server run passed six tests and skipped two suites. With an isolated MongoDB 8.0 replica set, the full run passed 29 tests with zero failures or skips, including 18 controlled deletion/creation races.

### Production Verification

Manual production verification was completed against the deployed Vercel frontend and Render backend.

- **Availability:** The deployed frontend loaded successfully, and the backend health endpoint returned HTTP 200.
- **Authentication:** Login, session persistence after page refresh, access-token refresh, logout, and protected-route behavior after logout were verified.
- **Application workflows:** Workspace and member management, project lifecycle, task creation and editing, assignment, filtering, drag-and-drop ordering, comments, activity, notifications, and profile/avatar updates were tested.
- **Session cookies:** Cookie behavior and attributes were checked during authenticated browser testing.
- **CSRF protection:** Requests to both the Render backend and Vercel proxy without the required `X-Taskflow-Request: 1` header returned HTTP 403. Requests with the header but an invalid empty body returned HTTP 400 during request validation.

Browser end-to-end and component tests are not configured. `.github/workflows/ci.yml` configures lint, build and replica-set tests, but its hosted execution remains unverified. See the [remediation report](docs/REMEDIATION_REPORT.md) for verification scope and remaining gaps.

## 🧗 Challenges

- **Concurrent refresh** — Multiple 401 responses need coordination, while separate tabs can still race.
- **Workspace isolation** — Tasks and comments require resolving their parent project before checking membership.
- **Data consistency** — Deletions and activity records span collections. Cloudinary operations need cleanup outside database transactions.
- **Task ordering** — Sparse positions reduce writes but introduce collision and precision concerns.
- **Cache synchronization** — Paginated local task lists must remain consistent with invalidated API queries.
- **Deployment** — Cookie attributes, CORS and proxy routing must agree across environments.

---

## 📚 Lessons Learned

- Authentication establishes identity while each resource operation needs its own authorization check.
- Session revocation and access-token expiry have different effects.
- Multi-document transactions protect related database writes, while external services require separate recovery handling.
- Cache invalidation is most useful when UI state follows the refreshed query data.
- Search and pagination should be measured against realistic data volumes.

---

<a id="future-improvements"></a>
## 🗺️ Future Improvements

- Validate the `trust proxy` configuration against the actual hosting proxy topology.
- Verify the configured replica-set CI job and add browser end-to-end tests for invitations, task reordering and profile changes.
- Add session management and invitation cancellation interfaces if product requirements warrant them.
- Measure search query plans and image-processing concurrency under realistic workloads.
- Use shared rate-limit storage when deploying multiple API instances, and monitor cleanup failures and provider delivery.
- Verify keyboard and screen-reader workflows with assistive technology. Consider a status-column board if needed.

## 🤝 Contributing

Feedback, issues and pull requests are welcome.

1. Fork the repository.
2. Create a feature branch.

   ```bash
   git checkout -b feature/your-feature
   ```

3. Commit your changes.

   ```bash
   git commit -m "Describe your change"
   ```

4. Push your branch.

   ```bash
   git push origin feature/your-feature
   ```

5. Open a pull request.

> [!TIP]
> For larger changes, discuss the proposed implementation in an issue first.

---

## 📄 License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.

---

## 📬 Contact

**Adarsh Dhauni**

Email — [adarshdhauni186@gmail.com](mailto:adarshdhauni186@gmail.com)

---

## 🌐 Connect With Me

<p align="left">
  <a href="https://github.com/adarshdhauni"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /></a>
  <a href="https://portfolio-xi-silk-b3un2mc452.vercel.app/"><img src="https://img.shields.io/badge/Portfolio-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio" /></a>
  <a href="https://www.linkedin.com/in/adarsh-dhauni-7146903a6/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
  <a href="https://leetcode.com/u/Adarsh_49/"><img src="https://img.shields.io/badge/LeetCode-FFA116?style=for-the-badge&logo=leetcode&logoColor=black" alt="LeetCode" /></a>
  <a href="mailto:adarshdhauni186@gmail.com"><img src="https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" /></a>
</p>

---

<div align="center">

Built with React, Vite, Node.js, Express, MongoDB and Tailwind CSS.

**Designed, developed and maintained by [Adarsh Dhauni](https://github.com/adarshdhauni).**

</div>
