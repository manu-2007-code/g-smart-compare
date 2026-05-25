# G Smart Compare

An electronics price comparison app that lets users find the best prices across Amazon, Best Buy, Apple, and more — in one place.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/g-smart-compare run dev` — run the frontend (port 25353)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: Firebase Firestore (with in-memory seed data fallback)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite, TailwindCSS, wouter, TanStack Query

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod validation schemas
- `artifacts/api-server/src/` — Express backend
  - `database/firebase.ts` — Firebase Firestore connection (with fallback)
  - `database/seedData.ts` — sample product data (iPhone 15, Samsung S24, MacBook Air M3, Pixel 8 Pro)
  - `services/productService.ts` — product CRUD + search + trending
  - `services/schedulerService.ts` — node-cron scheduled tasks
  - `controllers/` — request handlers
  - `routes/` — Express routers
- `artifacts/g-smart-compare/src/` — React frontend
  - `pages/` — Home, Products, ProductDetail, Search, Trending
  - `components/layout/Header.tsx` — top nav with search

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/healthz | Health check |
| GET | /api/products | List all products (filter: category, brand, inStock) |
| GET | /api/products/:id | Product detail with price summary |
| GET | /api/search?q= | Full-text search |
| GET | /api/trending | Trending products by view count |

## Architecture decisions

- Firebase Firestore is optional: if `FIREBASE_SERVICE_ACCOUNT` or `FIREBASE_PROJECT_ID` env vars are absent, the server falls back to in-memory seed data automatically — no setup required to run locally.
- OpenAPI-first: all types are generated from the spec; never hand-written client types.
- node-cron runs hourly cache refresh and daily trending recalculation in the background.
- All async route handlers are wrapped in `.catch(next)` for proper Express 5 error propagation.

## Product

- **Home** — hero search + featured products grid + trending section + stats bar
- **Products** — full catalog with filter controls (category, brand, in-stock toggle)
- **Product Detail** — price comparison table across stores, specs panel, savings calculator
- **Search** — real-time product search with query term highlighting
- **Trending** — ranked products by view count with leaderboard

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Firebase Admin SDK requires `FIREBASE_SERVICE_ACCOUNT` (JSON string) or `FIREBASE_PROJECT_ID` env var. Without either, app works fine with seed data.
- After any OpenAPI spec change, always re-run codegen: `pnpm --filter @workspace/api-spec run codegen`
- API server must be rebuilt (`pnpm run dev`) after route changes — esbuild bundles everything.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
