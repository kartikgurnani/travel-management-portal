# Roadmap — Travel Management Portal

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

Phases are sequential by dependency, not by calendar. A phase is done when its exit criteria are met and demonstrated in staging with sandbox providers, then in production behind feature flags.

## Phase 0 — Foundation
- [x] Repository (public), licence (full ownership: Kartik Gurnani), GitHub templates (PR, issues, release).
- [x] Architecture, database strategy, integration plan, city-booking model, multi-cloud, security, and code-safety docs.
- [x] Local data layer: docker-compose with PostgreSQL, MySQL, MongoDB, Elasticsearch, Redis, Qdrant, MinIO.
- [ ] Monorepo scaffold: pnpm + Turborepo, Next.js web, NestJS API, shared packages, CI (lint/typecheck/test/security scans).
- **Exit:** `docker compose up` + app shells run locally; CI green on an empty PR.

## Phase 1 — Core platform & city catalogue
- Identity module (register/login, traveller profiles, RBAC for admin).
- Cities module: seed top Indian + international cities, aliases, airports/stations, neighbourhoods, cab zones, city pages (content skeleton).
- Provider adapter framework: contract, registry, mock adapter, one sandbox adapter end-to-end.
- Unified search over Elasticsearch (seeded/mock inventory), autocomplete, filters/sort.
- Booking core: holds, lifecycle states, idempotency, outbox events. Payments in sandbox mode.
- API security baseline: gateway rate limits, JWT rotation, input validation, audit log. CDN for static assets/images.
- **Exit:** traveller can search a city, see normalised mock flight/hotel/cab results, and complete a sandbox booking.

## Phase 2 — Live providers, real bookings & India launch (detailed plan)
Detailed plan: [PHASE2_PLAN.md](PHASE2_PLAN.md). Summary:
- Live adapters in priority order, each behind feature flags: MakeMyTrip (partner/affiliate), Booking.com (partner API), Skyscanner (affiliate), Google (deep links + Places), Bing (Maps/routing + deep links). See INTEGRATIONS.md.
- Cab providers per launch city with zone-based pricing (airport/station/point-to-point/hourly).
- Real payments (PCI-scoped via provider-hosted pages), refunds, invoices, email/SMS/WhatsApp confirmations, admin ops console.
- City bundles (flight + hotel + cab) with bundle pricing rules and one itinerary.
- CDN + image pipeline, WAF/API security (rate limiting, bot rules, geo), observability (logs/metrics/traces/alerts), backups + restore drills.
- Cloud landing zone via Multi-Cloud Manager: primary cloud chosen, others as standby/test (see MULTI_CLOUD.md).
- **Exit:** real-money flights + hotels (+ cabs in launch cities) bookable end-to-end; payment reconciliation clean for 2 weeks; restore drill passed; incident runbook tested.

## Phase 3 — Scale & intelligence
- Extract `search` and `providers` services; Redpanda/Kafka event backbone; CDC from PostgreSQL/MySQL to search.
- Horizontal scaling: stateless API replicas, read replicas, Elasticsearch/Qdrant clusters, Redis cluster; CDN multi-region; edge caching of city pages.
- Vector recommendations: similar hotels/trips, semantic city search ("beach city near Goa"), support-assistant RAG over help content.
- Licensed public-web lookup through a currently supported provider, with AI answers grounded in approved sources and provider citations.
- Read-only repository search and Q&A over explicitly authorized repositories, pinned to commit SHAs with permission-aware retrieval and file/line citations.
- Price alerts, fare signals, personalised ranking; A/B testing framework.
- **Exit:** search p95 < 300 ms at peak; recommendations live; load test at 5× launch forecast passed.

## Phase 4 — Expansion & platformisation
- Trains, buses, experiences/activities, holiday packages, group/corporate travel.
- Multi-language city content, more countries, loyalty programme, traveller reviews/photos community.
- Native mobile apps reusing the API; partner extranet for hotels/cab operators.
- Multi-cloud active-active evaluation (traffic steering via CDN/DNS) once single-cloud operations are mature.
- **Exit:** defined per workstream as phases are planned in detail.

## Cross-cutting tracks (run through every phase)
- **Security:** API security, cloud security, secrets management, dependency & container scanning, pen-test before launch gates. See SECURITY_ARCHITECTURE.md.
- **Code safety:** protected `main`, PR reviews, required CI/security checks, signed commits, CODEOWNERS. See CODE_SAFETY.md.
- **Community:** suggestions, feedback, feature requests, provider requests — triaged weekly into this roadmap. See COMMUNITY.md.
- **Multi-cloud:** Azure, AWS, and GCP managed through the owner's Multi-Cloud Manager repo. See MULTI_CLOUD.md.

## Backlog policy
Community suggestions (Discussions → Suggestions) and feedback are reviewed weekly; accepted items enter the phase backlog with an issue link.
