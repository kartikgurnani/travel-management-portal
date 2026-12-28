# Database strategy — polyglot persistence

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

Rule zero: **every fact has exactly one owning database.** Other databases hold derived copies (indexed, cached, embedded) that can be rebuilt. There are no cross-database joins — services combine data through APIs and events.

| Database | Owns (source of truth) | Derived copies it holds | Why |
|---|---|---|---|
| **PostgreSQL 16** | Users, traveller profiles, bookings, booking components, payments, ledger, refunds, pricing rules, sessions metadata | — | ACID transactions, constraints, money correctness. Also hosts pgvector as an optional fallback store. |
| **MySQL 8** | Provider catalogue: hotels/properties, rooms, routes, cab fleets/zones as fed by providers | Read replicas for reporting | Provider feeds are bulk, relational, and partner-shaped; isolating them keeps feed churn out of the transactional core. |
| **MongoDB 7** | Itineraries, raw provider payloads (archived verbatim), reviews, city guides/CMS content, notification templates/logs | — | Document-shaped, evolving content; raw payloads must be kept exactly as received for disputes/audits. |
| **Elasticsearch 8** | — (fully derived) | Flight/hotel/cab search documents, city autocomplete, geo queries, facets | Sub-second filtered search at scale. Rebuildable from PostgreSQL/MySQL/MongoDB + provider sync. |
| **Qdrant** | — (derived) | Embeddings of hotels, cities, experiences, help articles | Semantic search, "similar stays", recommendations, support RAG. Collection versioned by embedding model. |
| **Redis 7** | — (ephemeral) | Cache (search results, city pages), sessions, rate limits, BullMQ queues, locks | Speed and queueing; nothing here is the only copy of anything important. |
| **S3 / MinIO** | Images, documents, invoices, exports | — | Object storage for binaries; URLs/metadata stored in PostgreSQL/MongoDB. |
| **Redpanda/Kafka** (Phase 3) | Event log | — | BookingConfirmed, PriceChanged, InventoryUpdated… replaces/augments the outbox relay. |
| **PostgreSQL** (AI layer) | `price_checks`, `ai_model_routes`, `ai_invocations` | — | Audit which live model checked which price, with cost (see docs/ai/) |
| **Qdrant** (AI layer) | — (derived) | `travel-embeddings` via T4 embedding models (Vertex/Azure) | Semantic city/offer search; collection versioned by embedding model |

## Consistency & sync rules

1. **Transactional outbox (PostgreSQL):** booking/payment writes and their events commit together; a relay publishes events to workers/indexers. No dual-write bugs.
2. **Indexers** project PostgreSQL/MySQL/MongoDB changes into Elasticsearch and Qdrant. Every derived document carries `source`, `source_id`, `updated_at`, and `index_version` so rebuilds are safe.
3. **Provider sync** writes raw payloads to MongoDB first, then normalised catalogue rows to MySQL, then search documents to Elasticsearch. Prices in search are *indicative*; checkout always re-validates live.
4. **Migrations:** expand → migrate/backfill → contract, reversible within a release. Elasticsearch mappings change via new index + alias swap. Vector model changes via new collection + backfill.
5. **Backups:** PostgreSQL/MySQL/MongoDB point-in-time backups; Elasticsearch/Qdrant/Redis are rebuilt, not restored, unless a snapshot is cheaper.

## Local development

`docker compose up -d` starts all of the above on a developer machine (see `.env.example` for connection strings). Production uses managed equivalents with the same connection-string shapes.
