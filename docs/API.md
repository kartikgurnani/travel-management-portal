# API sketch (`/api/v1`)

Copyright (c) 2026 Kartik Gurnani. All rights reserved. This is the contract sketch; the implemented OpenAPI spec ships with Phase 1.

## Conventions
- REST/JSON, versioned. Auth: Bearer JWT (access) + refresh rotation. Errors: `{ error: { code, message, details } }`.
- Every mutating request accepts an `Idempotency-Key` header.
- Prices: minor units + ISO currency code, always.

## Core endpoints (sketch)

| Area | Endpoint | Purpose |
|---|---|---|
| Cities | `GET /cities`, `GET /cities/:slug`, `GET /cities/search?q=` | City catalogue, city page data, autocomplete |
| Flights | `GET /flights/search` (city, dates, pax), `GET /flights/:id/fare` | Search + fare re-validation |
| Hotels | `GET /hotels/search` (city, dates, guests), `GET /hotels/:id` | Search + property detail |
| Cabs | `GET /cabs/search` (city, pickup, drop, time), `GET /cabs/zones/:cityId` | Zone/point-to-point pricing |
| Bookings | `POST /bookings/holds`, `POST /bookings/:id/confirm`, `POST /bookings/:id/cancel`, `GET /bookings`, `GET /bookings/:id` | Hold → pay → confirm lifecycle; bundles link components via `booking_group_id` |
| Payments | `POST /payments/intents`, webhook receiver | Provider-hosted payment; ledger in PostgreSQL |
| Users | `POST /auth/register|login|refresh`, `GET/PATCH /me` | Identity |
| Trips | `GET /me/trips`, `GET /me/trips/:id/itinerary` | Traveller dashboard (itinerary from MongoDB) |
| Admin | `/admin/*` | Providers, cities, content, ops (RBAC) |
