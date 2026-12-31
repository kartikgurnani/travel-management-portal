# Travel Management Portal

Book flights, hotels, cabs, and complete city itineraries in one place — built city-first, powered by multiple databases, and designed to aggregate travel suppliers through a single provider-adapter layer.

> **Owner:** Kartik Gurnani · **Licence:** Proprietary, all rights reserved (see [LICENSE](LICENSE)) · **Status:** Architecture & scaffolding phase · **Repository:** public

![Architecture](docs/assets/architecture.png)

## What this portal does

- **Search and book flights, hotels, and cabs** — plus trains, buses, experiences, and holiday packages as the roadmap progresses.
- **City-wise booking as a first-class concept.** Every search, listing, and itinerary is organised around a city. A traveller lands on a city page, sees flights *to* that city, hotels *in* that city, cabs *within* that city, and local experiences — then books a bundle or each item separately.
- **Aggregate many suppliers behind one checkout.** Google, Bing, Skyscanner, MakeMyTrip, Booking.com, and additional providers are integrated through adapters (official APIs where available, affiliate/deep-link flows where a booking API is not public). See [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md) for the honest per-provider picture.
- **Recommend intelligently.** Elasticsearch powers fast faceted search. A vector database powers semantic search, similar-trip recommendations, and support assistance.

## Architecture at a glance

| Layer | Choice |
|---|---|
| Frontend | Next.js (TypeScript), city pages + booking flow |
| Backend | NestJS modular monolith first, services extracted later |
| API | REST + OpenAPI, versioned (`/api/v1`) |
| Primary DB | PostgreSQL 16 (users, bookings, payments, ledger) |
| Catalogue DB | MySQL 8 (provider feeds, partner catalogue replica) |
| Document DB | MongoDB 7 (itineraries, raw provider payloads, reviews, CMS) |
| Search DB | Elasticsearch 8 (flights, hotels, cabs, autocomplete, geo) |
| Vector DB | Qdrant (embeddings, semantic search, recommendations) |
| Cache / queues | Redis 7 (cache, sessions, rate limits, job queues) |
| Object storage | MinIO locally / S3 in production (images, documents) |
| Events | Transactional outbox first; Redpanda/Kafka in Phase 3 |

Full detail: [Architecture](docs/ARCHITECTURE.md) · [Database strategy](docs/DATABASES.md) · [Roadmap](docs/ROADMAP.md)

## Repository layout

```
travel-management-portal/
├── apps/            # web (Next.js), admin, mobile-web shells
├── services/        # api (NestJS), workers, search-indexer
├── packages/        # shared contracts, ui, config, provider-sdk
├── docs/            # architecture, roadmap, integrations, ADRs
├── infra/           # docker, environments, IaC notes
└── .github/         # templates, workflows, release config
```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:3427e1668d4282099e6d93453cd78969070eae65ee4a5800f59e6241851e90de -->

## Getting started (Phase 0 scaffold)

Use Docker Engine 28 or newer with Docker Compose. The data services are for local development and publish to IPv4 loopback. See the [security policy](SECURITY.md#local-data-layer) and [upgrade instructions](docs/DEPLOYMENT.md#local-data-layer-upgrade).

<!-- /coderabbit-ai-generated:v1 -->

```bash
corepack enable
corepack prepare pnpm@10.6.5 --activate
pnpm install
cp .env.example .env
docker compose up -d          # Postgres, MySQL, Mongo, Elasticsearch, Redis, Qdrant, MinIO
pnpm --filter travel-portal-web dev
```

The traveller-facing UI preview uses sample data only; live travel-provider APIs, AI verification, booking, and payment are not connected. Run workspace checks from the repository root with `pnpm test`, `pnpm typecheck`, and `pnpm build`.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — system design, services, data flow, booking flow
- [Roadmap](docs/ROADMAP.md) — phased plan from scaffold to launch
- [Databases](docs/DATABASES.md) — which DB owns what, and the rules between them
- [Integrations](docs/INTEGRATIONS.md) — Google, Bing, Skyscanner, MakeMyTrip, Booking.com, and more
- [Search, AI, and repository knowledge Wiki](docs/wiki/Home.md) — provider status, grounded search, repository reading, citations, and access boundaries
- [City-wise booking](docs/CITY_BOOKING.md) — the city-first product model
- [Aggregator adapter spec (Skyscanner · MakeMyTrip · Booking.com)](docs/integrations/AGGREGATOR_ADAPTER_SPEC.md)
- [Multi-model AI layer (Manus · Gemini · Claude · ChatGPT · Meta AI · Vertex · Azure OpenAI)](docs/ai/MULTI_MODEL_AI_LAYER.md)
- [Traveller web preview](apps/web/README.md) — offer cards with provider-sourced prices and advisory verification states (illustrative fixtures only)
- [API sketch](docs/API.md) · [Deployment](docs/DEPLOYMENT.md) · [Community](docs/COMMUNITY.md)
- [Phase 2 plan](docs/PHASE2_PLAN.md) · [Multi-cloud (Azure/AWS/GCP)](docs/MULTI_CLOUD.md) · [Security architecture](docs/SECURITY_ARCHITECTURE.md)
- [Code safety](docs/CODE_SAFETY.md) · [Scalability](docs/SCALABILITY.md) · [Community features](docs/COMMUNITY_FEATURES.md) · [Stakeholder presentation](docs/STAKEHOLDER_PRESENTATION.md)

## Community

Suggestions, feedback, questions, and bug reports are welcome — see [Community & feedback](docs/COMMUNITY.md). Use GitHub Discussions for suggestions and feedback, and issue templates for bugs and booking problems.

## Licence

Copyright (c) 2026 Kartik Gurnani. All rights reserved. This is proprietary software owned in full by Kartik Gurnani. See [LICENSE](LICENSE).
