# Architecture — Travel Management Portal

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

## 1. Product definition

A travel booking portal where a traveller picks a **city** first, then books flights to that city, hotels in that city, cabs within that city, and experiences around that city — separately or as a bundle — with prices aggregated from multiple travel providers behind one checkout.

## 2. Design principles

1. **City-first.** City is a first-class entity with its own pages, content, airports/stations, cab zones, and bundles. See [CITY_BOOKING.md](CITY_BOOKING.md).
2. **Providers behind adapters.** No provider's quirks leak into the booking core. Every supplier implements one adapter contract. See [INTEGRATIONS.md](INTEGRATIONS.md).
3. **Polyglot persistence, one owner per fact.** Each database owns specific data. No cross-database joins. See [DATABASES.md](DATABASES.md).
4. **Modular monolith first.** One deployable backend with strict module boundaries in Phase 1; extract services only when scale or team size demands it (ADR 0001).
5. **Search is a product feature.** Elasticsearch + vector search are core, not add-ons.
6. **Money correctness.** Bookings and payments use a double-entry-style ledger in PostgreSQL. Prices are always re-validated with the provider before payment.
7. **Compliance by design.** Attribution, caching TTLs, and display rules per provider are enforced in the adapter layer, respecting each provider's terms.

## 3. System diagram

![System architecture](assets/architecture.png)

Source diagram: `assets/architecture.mmd` (Mermaid). Traveller flows run left→right: search fans out to the search cluster and provider adapters; booking writes to PostgreSQL and emits events; indexers keep Elasticsearch and Qdrant current.

## 4. Components

### 4.1 Clients
- **Web app** (Next.js, TypeScript): city pages, search, booking flow, account, trips dashboard.
- **Admin console**: provider management, city content, pricing rules, booking operations, refunds.
- **Mobile web** (responsive/PWA first); native app shells later reusing the same API.

### 4.2 Edge / API gateway
- TLS termination, rate limiting, request IDs, auth verification.
- Public API versioned at `/api/v1` (see [API.md](API.md)). Internal service calls use the same contracts.

### 4.3 Backend — modular monolith (Phase 1), services later
Modules inside the NestJS application, each owning its tables and events:
- `identity` — users, traveller profiles, auth, roles.
- `cities` — city catalogue, aliases, airports/stations, neighbourhoods, cab zones, content.
- `search` — unified flight/hotel/cab search, faceting, sorting, autocomplete (backed by Elasticsearch).
- `providers` — adapter registry, credentials, health, rate limits, raw-payload archival.
- `booking` — holds, pricing re-validation, booking lifecycle, bundles.
- `payments` — payment intents, webhooks, refunds, ledger (PostgreSQL).
- `pricing` — fare rules, markup/commission, currency conversion, price caching policy.
- `content` — city guides, hotel descriptions, reviews, images (MongoDB-backed documents).
- `notifications` — email/SMS/push templates and delivery log.
- `recommendations` — vector search, similar stays/trips, "travellers also booked" (Qdrant).

Extraction path (Phase 3+): `search`, `providers`, and `notifications` become independent services first; `booking`/`payments` stay together longest because they share transactional integrity.

### 4.4 Workers
- Provider sync (schedules, fares, hotel content), search indexers, embedding jobs, notification dispatch, booking expiry sweeper, reconciliation jobs. Redis-backed queues in Phase 1; Kafka/Redpanda events in Phase 3.

### 4.5 Data layer (summary — detail in DATABASES.md)
PostgreSQL (transactions) · MySQL (provider catalogue) · MongoDB (documents/raw payloads) · Elasticsearch (search) · Qdrant (vectors) · Redis (cache/queues) · S3/MinIO (files).

## 5. Key flows

### 5.1 City search → results
1. Traveller picks a city (autocomplete from Elasticsearch; city entity resolves aliases, airport codes, nearby cities).
2. Search module queries Elasticsearch for indexed inventory **and** fans out to live provider adapters in parallel (with per-provider timeouts and circuit breakers).
3. Results are normalised to one schema, de-duplicated, priced in the traveller's currency, ranked, and returned with provider attribution and deep-link/booking options.

### 5.2 Booking (flight / hotel / cab / bundle)
1. Create a booking **hold** in PostgreSQL (state `HELD`, expiry timestamp).
2. Re-validate price & availability with the provider adapter (never trust a cached price at checkout).
3. Take payment via the payment provider; write ledger entries.
4. Confirm with the provider; store confirmation references; emit `BookingConfirmed` via the transactional outbox.
5. Notifications, itinerary document (MongoDB), and index updates follow from events.
6. Failures run compensating actions: release hold, void/refund, notify. Idempotency keys on every mutating call.

### 5.3 City bundle
A bundle is a booking group linking a flight booking, hotel booking(s), and cab booking(s) for one city trip, with one itinerary view and bundle-level pricing rules. Each component remains a normal booking underneath.

## 6. Non-functional requirements

| Concern | Target |
|---|---|
| Search latency (cached/indexed) | p95 < 300 ms |
| Live provider fan-out | per-provider timeout 2–4 s, partial results allowed |
| Availability | Booking/payment path 99.9%; search degrades gracefully |
| Consistency | Strong for bookings/payments (PostgreSQL); eventual for search/vectors |
| Security | OAuth2/JWT, RBAC, encrypted secrets, PII minimisation, audit log |
| Observability | Structured logs, metrics, traces; booking/payment alerts |

## 7. Environments

`local` (docker-compose) → `dev` → `staging` (sandbox provider keys) → `production` (live keys, managed DBs). Provider adapters always support a mock/sandbox mode so development never needs live credentials.

## 8. Decision records

See `docs/adr/`: 0001 modular monolith first · 0002 polyglot persistence · 0003 provider adapter pattern.

## 9. Scalability & multi-cloud (summary)
The API tier is stateless and horizontally scaled; search/vectors scale independently; workers absorb peaks asynchronously; CDN/edge serves city pages and media. Production runs cloud-agnostically across Azure, AWS, and GCP, operated from the owner's Multi-Cloud Manager repository. Detail: [SCALABILITY.md](SCALABILITY.md) · [MULTI_CLOUD.md](MULTI_CLOUD.md) · [SECURITY_ARCHITECTURE.md](SECURITY_ARCHITECTURE.md) · [CODE_SAFETY.md](CODE_SAFETY.md).

## 10. Multi-model AI layer (price intelligence)

A router module (`price-intelligence`) uses Manus, Gemini, Claude, ChatGPT/GPT, Meta Llama, Vertex AI and Azure OpenAI through tiered aliases (T1 fast → T2 standard → T3 premium judge, T4 embeddings) to normalise, verify and explain aggregator prices across Skyscanner, MakeMyTrip and Booking.com. LLMs never set prices — adapter re-price and the PostgreSQL ledger remain authoritative. Detail: [MULTI_MODEL_AI_LAYER.md](ai/MULTI_MODEL_AI_LAYER.md) · [PROVIDER_ENDPOINTS.md](ai/PROVIDER_ENDPOINTS.md).
