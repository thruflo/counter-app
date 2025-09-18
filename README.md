# Electric Todos

Local-first todo app that pairs **ElectricSQL** (read-path sync engine) with **TanStack DB** (client-side collections, live queries, and optimistic mutations). The app keeps Electric behind an Express proxy, performs writes via a REST API that returns Postgres transaction IDs, and lets TanStack DB reconcile optimistic state when Electric streams the authoritative changes.

## Stack

- **Client:** React + TanStack DB (`electricCollectionOptions`) with live queries
- **Sync:** Electric Shapes fetched through a server-side proxy (`/electric/todos`)
- **Backend:** Express + `pg` for mutations that emit `txid`
- **Database:** PostgreSQL 14+ with logical replication enabled (required by Electric)

## Getting Started

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env` and fill in secrets:
   ```bash
   cp .env.example .env
   ```

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` | Connection string for your Postgres instance |
   | `SOURCE_ID` / `SOURCE_SECRET` | Electric Cloud (or self-hosted) credentials — never expose to the browser |
   | `ELECTRIC_SHAPE_URL` | Electric shape endpoint (usually `https://api.electric-sql.cloud/v1/shape`) |
   | `PORT` | Express server port (defaults to `4000`) |

3. **Create the `todos` table**
   ```bash
   psql "$DATABASE_URL" -f server/sql/001_create_todos.sql
   ```

4. **Run dev servers**
   ```bash
   pnpm dev
   ```
   - Vite dev server: http://localhost:5173
   - Express API & Electric proxy: http://localhost:4000

## How It Works

- All client reads go through TanStack DB’s Electric collection at `/electric/todos`, which the Express proxy forwards to Electric **after** injecting the table definition and server-picked filters. Only Electric protocol query params are passed through.
- Client mutations (`insert`, `update`, `delete`) call the Express `/api/todos` endpoints. Each mutation is wrapped in a Postgres transaction that calls `pg_current_xact_id()` to capture the authoritative `txid` **before** committing.
- TanStack DB waits on `awaitTxId(txid)` so optimistic state sticks around until Electric streams the matching change log entry. No flicker, no race conditions.
- Environment secrets (`SOURCE_SECRET`) live exclusively on the server; the browser only talks to your backend.

## Folder View

```
.
├── server
│   ├── db.ts                # Postgres pool + txid helper
│   ├── env.ts               # Env parsing with zod
│   ├── index.ts             # Express entrypoint & wiring
│   ├── routes
│   │   ├── electricProxy.ts # Electric shape proxy (HTTP read path)
│   │   └── todos.ts         # REST mutations returning txids
│   └── sql
│       └── 001_create_todos.sql
├── src
│   ├── App.tsx              # React shell + TanStack DB bootstrap
│   ├── collections
│   │   └── todos.ts         # Electric collection + optimistic handlers
│   ├── components
│   │   ├── TodoForm.tsx
│   │   └── TodoList.tsx
│   ├── db.ts                # Database container for collections
│   ├── lib
│   │   ├── api.ts           # REST client that returns txids
│   │   └── schema.ts        # Shared zod schemas/types
│   ├── main.tsx             # App bootstrap with DatabaseProvider
│   ├── styles.css
│   └── vite-env.d.ts
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Electric Integration Notes

- **Security rules:** Electric credentials are attached inside the proxy (`server/routes/electricProxy.ts`). The browser never sees `SOURCE_SECRET`.
- **Shapes:** `/electric/todos` subscriptions are single-table (`todos`) with columns limited to the fields required by the UI.
- **Latency:** For local dev, Electric uses HTTP long-poll. If you see stalled updates, front an HTTP/2 proxy (Caddy/Nginx) or use Electric Cloud.
- **Schema changes:** If you need a different shape (e.g., filtered by user ID), create a new proxy endpoint instead of altering a live subscription.

## Testing Ideas

- Electric collections rely on `fetch`, so you can mock responses with `vitest` or similar by injecting a custom `fetchClient` via `shapeOptions` during tests.
- API routes are standard Express handlers — integration tests can run against a test DB and assert that each mutation response contains a `txid` and that Electric receives matching change logs.

## Next Steps

1. Add authentication to gate `/api/*` and `/electric/*` routes before production.
2. Expand the schema (e.g., lists, users) and use TanStack DB joins for cross-collection views.
3. Deploy the Express proxy as an edge function or serverless handler close to Electric/Vercel Edge.

