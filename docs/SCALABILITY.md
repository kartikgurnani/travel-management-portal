# Scalability plan

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

## Why this design scales
- **Stateless API tier** behind a gateway/CDN: add replicas freely. Sessions/JWT and Redis keep state out of app servers.
- **Search offloaded:** Elasticsearch (indexed inventory + facets) and Qdrant (vectors) scale independently of booking transactions; live provider fan-out is parallel with timeouts/circuit breakers, so results stream in without blocking.
- **Queues/workers:** provider sync, indexing, embeddings, notifications are asynchronous (Redis queues now, Kafka/Redpanda in Phase 3) — peak writes never block checkout.
- **Data tier:** PostgreSQL read replicas for reporting/trips reads; MySQL catalogue reads cached in Redis/CDN; MongoDB raw-payload archive is append-heavy and shards cleanly.
- **CDN/edge:** city pages, images, and static assets served from edge PoPs in every cloud (see MULTI_CLOUD.md); API responses cacheable per provider TTL rules.

## Scaling triggers (measured, not guessed)
| Signal | Action |
|---|---|
| API CPU > 65% sustained | Add replicas (HPA in Kubernetes) |
| Search p95 > 300 ms | Scale ES nodes/shards; tune mappings; expand cache |
| Provider timeout rate rising | Circuit-breaker tuning; shift traffic weights between providers |
| PostgreSQL connections/CPU pressure | Connection pooling (PgBouncer), read replicas, index review |
| Queue lag growing | Scale workers; split hot queues (indexing vs notifications) |

## Evolution path
Phase 1 modular monolith → Phase 2 hardened single-cloud production with CDN/WAF → Phase 3 extracted search/provider services + event backbone + multi-region → Phase 4 evaluated multi-cloud active-active. Each step keeps the same contracts (API.md, provider-sdk), so scaling never rewrites the booking core.
