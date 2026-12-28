# ADR 0002 — Polyglot persistence

- Status: Accepted · Owner: Kartik Gurnani

## Context
Transactions, provider feeds, documents, full-text search, vectors, cache, and files have different access patterns. One database would serve all of them poorly.

## Decision
PostgreSQL (transactions) · MySQL (provider catalogue) · MongoDB (documents/raw payloads) · Elasticsearch (search) · Qdrant (vectors) · Redis (cache/queues) · S3/MinIO (files), under the rules in docs/DATABASES.md (one owner per fact, outbox events, rebuildable derived stores).

## Consequences
Right tool per job and independent scaling; operational cost managed via docker-compose locally and managed services in production.
