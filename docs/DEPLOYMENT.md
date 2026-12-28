# Deployment

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

- **Local:** `docker compose up -d` for the data layer; app via pnpm (Phase 1 scaffold).
- **Environments:** dev → staging (sandbox provider keys, seeded cities) → production (live keys, managed PostgreSQL/MySQL/MongoDB/Elasticsearch/Qdrant/Redis, S3).
- **Config:** all settings via environment variables (see `.env.example`). Secrets live in the platform secrets manager, never in git.
- **Releases:** use `docs/releases/TEMPLATE.md` + `.github/release.yml` categories. Database changes follow expand→migrate→contract with a written rollback.
- **Provider rollout:** adapters ship behind feature flags (mock → affiliate → live) per provider.
