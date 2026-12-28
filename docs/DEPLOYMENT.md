# Deployment

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

- **Local:** `docker compose up -d` for the data layer; app via pnpm (Phase 1 scaffold).
- **Environments:** dev → staging (sandbox provider keys, seeded cities) → production (live keys, managed PostgreSQL/MySQL/MongoDB/Elasticsearch/Qdrant/Redis, S3).
- **Config:** all settings via environment variables (see `.env.example`). Secrets live in the platform secrets manager, never in git.
- **Releases:** use `docs/releases/TEMPLATE.md` + `.github/release.yml` categories. Database changes follow expand→migrate→contract with a written rollback.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:409310b2de88dbe80a634e18a2ec9b6e01101b430f82eba24e7254caa6686808 -->

- **Provider rollout:** adapters ship behind feature flags (mock → affiliate → live) per provider.

## Local data layer upgrade

1. Use Docker Engine 28 or newer with Docker Compose. Review any local Compose overrides and keep published ports on `127.0.0.1`. Docker Engine versions before 28 do not reliably isolate loopback publications from other hosts on the same network segment.
2. Set the host in existing local data service URLs to `127.0.0.1` (see [.env.example](../.env.example)); keep your existing credentials. Host port numbers stay the same. For another container on the Compose network, use the service name and container port instead.
3. Run `docker compose config --quiet`, then `docker compose up -d` to recreate changed containers. This keeps the named volumes. For MySQL, clients must support the account's authentication plugin; new volumes use MySQL 8.4 defaults. If an older volume contains accounts using `mysql_native_password`, plan an account migration to `caching_sha2_password` before using that volume with the new configuration. Back up the volume before any account changes.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:07170fc6c7f9d68fbdf0ec67f62135d15e3a47e01e8eb617a45fbcd45fff3445 -->

### Object storage image availability

The configured `minio/minio:latest` image could not be pulled during release validation, and [the upstream MinIO community repository](https://github.com/minio/minio) is archived. Until a maintained local object storage image is selected, developers who do not need object storage can start the other services explicitly:

```bash
docker compose up -d postgres mysql mongo elasticsearch redis qdrant
```

Preserve the MinIO volume if you have existing local objects. See [the security policy](../SECURITY.md#local-data-layer) for local usage limits.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->
