# Security architecture — API, cloud & application protection

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

## Layers
1. **Edge/CDN:** TLS everywhere (HSTS), CDN caching, WAF managed rules (OWASP), bot management, geo/rate rules, DDoS absorption by the cloud edge (CloudFront/Front Door/Cloud CDN per MULTI_CLOUD.md).
2. **API security:** gateway authentication (OAuth2/JWT with rotation), per-client rate limits + quotas, schema validation on every request, idempotency keys, CORS allow-list, request-size limits, audit logging of admin/finance actions.
3. **Application:** RBAC (traveller, ops, admin, finance), ownership checks on every booking read, input sanitisation, parameterised queries/ORM only, secrets never in code or browser, PII minimisation + masking in logs.
4. **Payments:** provider-hosted checkout only (PCI scope stays with the provider), webhook signature verification, no card data stored — ever (see SECURITY.md).
5. **Cloud security (via Multi-Cloud Manager):** private subnets for data layer, no public DB endpoints, KMS-encrypted storage/backups, IAM least-privilege per service, secrets in managed vaults with rotation, VPC flow logs + cloud audit trails, budget/alert guardrails.
6. **Supply chain:** dependency scanning, container scanning, SAST in CI, signed release images (see CODE_SAFETY.md).

## Protection services consumed (roadmap)
| Service | Purpose | Phase |
|---|---|---|
| CDN + image optimisation | Fast city pages/media worldwide, origin offload | 1–2 |
| WAF + bot management | Block OWASP attacks, scrapers, credential stuffing | 2 |
| API gateway (limits, quotas, keys for partners) | Abuse control, partner access | 1–2 |
| DDoS protection (cloud edge) | Absorb volumetric attacks | 2 |
| Secrets manager + rotation | Provider/payment keys | 1–2 |
| Vulnerability scanning (deps, containers, DAST in staging) | Find issues before attackers do | 1+ |
| Audit log + SIEM-lite (central logs/alerts) | Detect and respond | 2–3 |
| Backup/PITR + restore drills | Ransomware/failure recovery | 2 |

## Incident posture
Runbooks for: payment webhook failures, provider outage, credential leak (rotate + revoke), WAF false-positive surge. Security reports follow SECURITY.md (private disclosure).
