# Travel Portal API

NestJS API workspace scaffold. The service starts on port 3001 by default and exposes a basic process health endpoint at `GET /api/v1/health`.

## Development

```bash
pnpm --filter travel-portal-api dev
```

## Build and typecheck

```bash
pnpm --filter travel-portal-api typecheck
pnpm --filter travel-portal-api build
pnpm --filter travel-portal-api start
```

The health endpoint confirms that the HTTP process is responding; it does not claim that databases, queues, or external travel providers are ready. Add dependency-aware readiness checks when those integrations are introduced.
