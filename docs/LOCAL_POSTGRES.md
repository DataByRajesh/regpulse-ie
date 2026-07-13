# Local PostgreSQL Development

RegPulse IE Phase 1 uses PostgreSQL for local development and tests. SQLite is no longer the primary writable runtime.

## Services

Docker Compose defines:

- `postgres`: local development database on `localhost:54329`, database `regpulse_ie_local`.
- `postgres_test`: isolated test database on `localhost:54330`, database `regpulse_ie_test`.
- `app`: optional container profile for running the app against the local database.

## Setup

1. Copy `.env.local.example` to `.env` for local development.
2. Start local databases:

```bash
pnpm db:local:start
```

3. Apply migrations:

```bash
pnpm db:migrate
```

4. Reset and seed deterministic synthetic data:

```bash
pnpm demo:reset
```

5. Run the app:

```bash
pnpm dev
```

## Test Database

Playwright uses `.env.test.example` through `scripts/with-env.mjs`, so E2E reset and app startup target `regpulse_ie_test` rather than the development database.

## Reset Safety

`scripts/reset-demo.mjs` refuses destructive resets unless `DATABASE_URL` points to the local RegPulse databases on `localhost:54329` or `localhost:54330`. It also respects `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true`, which should be set in cloud environments.

## Troubleshooting

- If `pnpm install` reports certificate verification errors, run with `NODE_OPTIONS=--use-system-ca`.
- If packages fail to link under OneDrive, `.npmrc` uses `package-import-method=copy` to avoid hardlink/import permission issues.
- If Docker reports the Linux engine pipe is missing or access denied, start Docker Desktop manually and confirm `docker info` works before running `pnpm db:local:start`.
