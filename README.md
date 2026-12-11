# isoHealth

Healthcare accessibility analysis: isochrones + nearby facilities (OpenStreetMap) + travel-time matrix (OpenRouteService).

## Setup

1. `npm install`
2. Get a free OpenRouteService key: https://openrouteservice.org/dev/#/signup (create a "Standard" token)
3. Edit `.env` and set `ORS_API_KEY=<your key>` (a template is in `.env.example`)
4. `npm run dev` -> http://localhost:8080

The `/api/*` routes run inside the Vite dev server locally and as Vercel serverless functions in production.

## Deploy on Vercel

1. Import the repo. Build command `npm run build`, output `dist` (already in `vercel.json`).
2. Project Settings -> Environment Variables: add `ORS_API_KEY` (Production + Preview), optionally `OVERPASS_USER_AGENT`.
3. Redeploy (variables only apply to new deployments).

## Health checks

- `GET /api/overpass-health` - checks the Overpass servers.
- Missing key shows `Server is missing ORS_API_KEY environment variable`.

See `docs/` for the routing-engine design.
