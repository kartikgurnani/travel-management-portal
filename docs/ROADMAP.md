# Roadmap — Travel Management Portal

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

Phases are sequential by dependency, not by calendar. A phase is done when its exit criteria are met and demonstrated in staging with sandbox providers.

## Phase 0 — Foundation (current)
- [x] Repository, licence (full ownership: Kartik Gurnani), and GitHub templates (PR, issues, release).
- [x] Architecture, database strategy, integration plan, city-booking model (this docs set).
- [x] Local data layer: docker-compose with PostgreSQL, MySQL, MongoDB, Elasticsearch, Redis, Qdrant, MinIO.
- [ ] Monorepo scaffold: pnpm + Turborepo, Next.js web, NestJS API, shared packages, CI (lint/typecheck/test).
- **Exit:** `docker compose up` + app shells run locally; CI green on an empty PR.

## Phase 1 — Core platform & city catalogue
- Identity module (register/login, traveller profiles, RBAC for admin).
- Cities module: seed top Indian + international cities, aliases, airports/stations, neighbourhoods, cab zones, city pages (content skeleton).
- Provider adapter framework: contract, registry, mock adapter, one sandbox adapter end-to-end.
- Unified search over Elasticsearch (seeded/mock inventory), autocomplete, filters/sort.
- Booking core: holds, lifecycle states, idempotency, outbox events. Payments in sandbox mode.
- **Exit:** traveller can search a city, see normalised mock flight/hotel/cab results, and complete a sandbox booking.

## Phase 2 — Live providers & real bookings (India launch)
- Adapters in priority order, each behind feature flags: MakeMyTrip (partner/affiliate terms), Booking.com (partner API), Skyscanner (affiliate), Google (metasearch deep links + Places content), Bing (Maps/Travel signals + deep links). See INTEGRATIONS.md for access realities.
- Cab providers (city-wise operators/aggregators) with zone-based pricing.
- Real payments, refunds, invoices, email/SMS confirmations, admin ops console.
- City bundles (flight + hotel + cab) with bundle pricing.
- **Exit:** real-money booking for at least flights and hotels in launch cities; reconciliation job clean for 2 weeks.

## Phase 3 — Scale & intelligence
- Extract `search` and `providers` services; Redpanda/Kafka event backbone; CDC from PostgreSQL/MySQL to search.
- Vector recommendations: similar hotels/trips, semantic city search ("beach city near Goa"), support-assistant RAG over help content.
- Price alerts, fare prediction signals, personalised ranking.
- **Exit:** search p95 < 300 ms at peak; recommendations live on city/hotel pages.

## Phase 4 — Expansion
- Trains, buses, experiences/activities, holiday packages, group/corporate travel.
- Multi-language city content, more countries, loyalty programme.
- Native mobile apps reusing the API.
- **Exit:** defined per workstream as phases are planned in detail.

## Backlog policy
Community suggestions (Discussions → Suggestions) and feedback are reviewed weekly; accepted items enter the phase backlog. See COMMUNITY.md.
