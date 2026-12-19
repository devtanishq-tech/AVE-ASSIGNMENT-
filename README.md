# Tanishq — Personal Profile

A responsive React profile card with an Express API and resilient live GitHub projects. The app uses an in-memory server cache and works without a database.

## Run locally

1. Install Node.js 18 or newer.
2. Copy `.env.example` to `.env` and set `GITHUB_USERNAME` to your GitHub username. `GITHUB_TOKEN` is optional.
3. Install and start both apps from the project root:

   ```sh
   npm install
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173). The Vite dev server proxies `/api` to Express on port 3000.

For a production-style local run, use `npm run build` followed by `npm start`, then open [http://localhost:3000](http://localhost:3000).

## Folder structure

- `client/` — Vite and React UI, responsive CSS, and theme handling.
- `server/src/models/` — Static profile content and fallback projects.
- `server/src/controllers/` — Request handlers for profile and projects.
- `server/src/routes/` — API route definitions.
- `server/src/services/` — GitHub API and in-memory cache logic.
- `server/src/middleware/` — JSON not-found and error handlers.
- `server/src/app.js` — Express app exported for local and serverless use.
- `server/src/server.js` — Local development server entry point.
- `api/index.js` — Vercel serverless entry point.
- `vercel.json` — Vercel build and routing configuration.

## API

- `GET /api/profile` — profile JSON including skills and links.
- `GET /api/projects` — `{ "projects": [...], "source": "live|cache|fallback" }`.
- `GET /api/health` — `{ "status": "ok" }`.

## GitHub caching

The server requests the latest six non-fork public repositories for `GITHUB_USERNAME`. An optional `GITHUB_TOKEN` is sent as a bearer token to raise the GitHub API limit. Successful results are cached in memory for 10 minutes. Requests during that window use the cache; after expiration the server refreshes from GitHub. If the request fails or times out after five seconds, the service uses stale cached results, or the model's fallback projects when it has no cache. `/api/projects` also sends `Cache-Control: public, s-maxage=600, stale-while-revalidate=600` for edge caching.

## Deploy to Vercel

1. Push this project to a Git provider and import the repository in Vercel.
2. Keep the root directory set to the repository root. Vercel reads `vercel.json`, builds the Vite client with `npm run build`, and serves `client/dist`.
3. In the Vercel project settings, add `GITHUB_USERNAME` (required for your live repos) and optionally `GITHUB_TOKEN` as environment variables for the Production, Preview, and Development environments you use.
4. Deploy. Vercel routes `/api/*` to `api/index.js`; the remaining paths serve the client app.
5. Check `/api/health` on the deployed domain and confirm the profile and projects render.

The in-memory cache belongs to each serverless instance and may reset between invocations; Vercel's response cache can serve `/api/projects` at the edge.
