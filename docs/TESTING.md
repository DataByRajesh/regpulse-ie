# Testing

Vitest covers filter parsing, enum display mappings, readiness metrics, mapping coverage, date formatting, dashboard summary generation, empty-string handling and invalid enum handling.

Playwright uses Chromium and starts an isolated seeded local database via `pnpm demo:reset` before the dev server. It checks dashboard metrics, obligation filtering, detail navigation, control filtering, evidence requirements and placeholder routes without console errors.

Quality gate:

```bash
pnpm demo:reset
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```