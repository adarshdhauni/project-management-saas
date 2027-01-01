# Taskflow Client

The client is the React and Vite single-page application for Taskflow. It uses React Router for navigation, Redux Toolkit for authentication state, and RTK Query for API requests and caching. Shared UI controls use Base UI primitives and Tailwind CSS.

## Local development

Use Node.js 22.14.0 as pinned in the repository's `.nvmrc`. Install dependencies from this directory.

```bash
npm ci
npm run dev
```

Start the server separately using the [root setup instructions](../README.md#-getting-started). Vite serves the client at http://localhost:5173 and proxies `/api` to http://localhost:5000 by default. To change the target, copy `.env.example` to `.env` and set `API_PROXY_TARGET`. Never place secrets in client configuration.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite with the local API proxy |
| `npm run build` | Build production assets in `dist/` |
| `npm run preview` | Preview the build with the local API proxy |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Apply available ESLint fixes |

## Deployment

`vercel.json` rewrites `/api/*` to the configured Render API URL and falls back to `index.html` for SPA routes. Verify the rewrite target and cookie behavior when changing deployment domains. See the [root README](../README.md#-deployment) for configuration and verification limitations.

The [architecture document](../docs/ARCHITECTURE.md) describes request handling and authentication.
