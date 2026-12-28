# Aggregator Adapter Specification — Skyscanner, MakeMyTrip, Booking.com

Copyright (c) 2026 Kartik Gurnani. All rights reserved. Owner: Kartik Gurnani.

> **Status:** Draft for review (PR: `feat/aggregator-adapter-spec`)
> **Scope:** Canonical adapter contract + per-provider binding for the Travel Management Portal's aggregator layer.
> **Companion files:** [OpenAPI sketch](AGGREGATOR_OPENAPI.yaml) · [JSON Schemas](schemas/) · [Sequence flows](SEQUENCE_FLOWS.md)
> **Related:** [INTEGRATIONS.md](../INTEGRATIONS.md) · [ADR 0003](../adr/0003-provider-adapter-pattern.md) · [API.md](../API.md) · [DATABASES.md](../DATABASES.md) · [SECURITY_ARCHITECTURE.md](../SECURITY_ARCHITECTURE.md)

---

## 0. Ground truth — what each provider actually offers

This spec is grounded in each provider's official developer documentation (checked Dec 2026). The three providers have **very different access models**, and the adapter design exists precisely to absorb those differences. Nothing in this portal scrapes a provider against its terms.

| Provider | Official surface | Access model | Booking capability in this portal | Docs |
|---|---|---|---|---|
| **Skyscanner** | Travel APIs (partner-only) | Application + API key via partners.skyscanner.net; partner portal for revenue/commissions; dedicated account manager | **Affiliate / metasearch mode:** live & indicative price search (Flights, Stays, Car Hire), content, autosuggest, geo, carriers, referrals deep links. Booking completes on the partner/Skyscanner side via deep link unless a full-booking arrangement is contracted. | developers.skyscanner.net/docs/intro |
| **MakeMyTrip** | myBiz corporate APIs (partner-issued) + affiliate/partner programmes | IP allow-listing + `partner-apikey` + `client-code` headers issued by the MakeMyTrip team; no self-serve public booking API | **Corporate travel-request mode:** push approved travel requests (flights + hotels) into myBiz and recall them. Consumer affiliate deep links as the interim mode. Full API booking only under a signed partner agreement. | mybiz.makemytrip.com/integrated-travel-solutions/travel-request-api |
| **Booking.com** | Connectivity APIs (partner-only) | Connectivity Partner onboarding via connect.booking.com; machine-account credentials; endpoint-level access control; HTTPS/TLS 1.2 mandatory | **Two-sided model:** (a) as a *demand* partner we consume rates/availability and reservations through the API; (b) the Connectivity API is primarily designed for partners *supplying* properties (pushing rates, availability, reservations). Our adapter implements the demand-side flows we are approved for and must not assume supply-side write access. | developers.booking.com/connectivity/docs |

**Design consequence:** one canonical contract, three bindings with different `capabilities()`:

- Skyscanner → `mode: METASEARCH` (search + deep link; no hold/confirm unless contracted)
- MakeMyTrip → `mode: TRAVEL_REQUEST` (push/recall corporate requests) + `mode: AFFILIATE` fallback
- Booking.com → `mode: DEMAND_API` (search/availability/reservations per approved endpoints)

See §7 for the per-provider capability matrix and §8–§10 for bindings.

---

## 1. Architecture position

```
Traveller ──▶ API Gateway (/api/v1) ──▶ Search module ──┬─▶ Elasticsearch (indexed offers)
                                                        └─▶ Provider adapters (live fan-out)
Booking module ──▶ adapters (re-price → hold/confirm or deep-link handoff)
Workers ──▶ provider sync ──▶ MongoDB (raw payloads) ──▶ MySQL (catalogue) ──▶ Elasticsearch / Qdrant
```

- Adapters live in `services/api` module `providers` (Phase 1–2 monolith), behind `packages/provider-sdk` contracts.
- Every provider call is server-side only. API keys never reach the browser.
- Raw provider payloads are archived verbatim in **MongoDB** (`provider_raw_payloads`) before normalisation. Normalised catalogue data lands in **MySQL**; search documents in **Elasticsearch**; embeddings in **Qdrant**; booking/payment truth in **PostgreSQL** (see DATABASES.md).

## 2. Canonical adapter contract (TypeScript)

```ts
// packages/provider-sdk — AggregatorAdapter
interface AggregatorAdapter {
  readonly providerId: ProviderId;              // 'skyscanner' | 'makemytrip' | 'bookingcom' | 'mock' | …
  capabilities(): ProviderCapabilities;

  // Discovery / content
  autosuggest(query: AutosuggestQuery): Promise<PlaceSuggestion[]>;
  getPlace(placeId: string): Promise<CanonicalPlace | null>;

  // Search (indicative or live, per capabilities)
  searchFlights(q: FlightSearchQuery): Promise<OfferPage<FlightOffer>>;
  searchStays(q: StaySearchQuery): Promise<OfferPage<StayOffer>>;
  searchCars(q: CarSearchQuery): Promise<OfferPage<CarOffer>>;      // Skyscanner Car Hire / cab partners

  // Pricing integrity — always called before payment/handoff
  reprice(token: string): Promise<RepriceResult>;

  // Booking lifecycle (only when capabilities.bookable === true)
  createHold(req: HoldRequest): Promise<HoldResult>;
  confirmBooking(id: string, paymentRef: string): Promise<BookingConfirmation>;
  cancelBooking(id: string, reason?: string): Promise<CancellationResult>;
  getBooking(id: string): Promise<BookingStatus>;

  // Affiliate / metasearch handoff (when bookable === false)
  buildDeepLink(offer: CanonicalOffer, ctx: HandoffContext): string;

  // Corporate travel-request mode (MakeMyTrip myBiz)
  pushTravelRequest?(req: TravelRequestPush): Promise<TravelRequestAck>;
  recallTravelRequest?(trfId: string, serviceId: string): Promise<TravelRequestAck>;

  // Webhooks
  verifyWebhook?(rawBody: Buffer, headers: Record<string,string>): boolean;
  parseWebhook?(rawBody: Buffer): ProviderEvent[];
}
```

Modes: `MOCK` | `METASEARCH` | `AFFILIATE` | `TRAVEL_REQUEST` | `DEMAND_API` | `SUPPLY_API`.
An adapter instance is constructed per provider **per mode** with its own credentials, base URL, timeouts and circuit breaker.

### 2.1 Canonical models (summary — full JSON Schema in `schemas/`)

| Model | Key fields |
|---|---|
| `FlightOffer` | `offerToken` (opaque, adapter-minted), `providerId`, `providerOfferId`, `legs[]` (carrier, flight no., origin/destination IATA, depart/arrive ISO-8601, cabin), `price {amountMinor, currency}`, `priceKind: LIVE\|INDICATIVE`, `expiresAt`, `deepLink?`, `attribution` |
| `StayOffer` | `offerToken`, `property {providerPropertyId, name, cityId, geo, starRating?, reviewScore?}`, `rate {amountMinor, currency, boardBasis, refundable, cancellationPolicy}`, `checkIn/checkOut`, `rooms/guests`, `priceKind`, `deepLink?` |
| `CarOffer` | `offerToken`, `pickup/dropoff` (place or geo), `vehicleClass`, `price`, `providerCarId`, `freeCancellation` |
| `CanonicalPlace` | `placeId` (portal-canonical), `kind: CITY\|AIRPORT\|AREA\|PROPERTY`, `cityId?`, `iata?`, `name`, `aliases[]`, `geo {lat, lon}`, `countryCode` |
| `BookingConfirmation` | `providerBookingId`, `status`, `pnr?`, `vouchers[]`, `cancellationPolicy`, `totalCharged {amountMinor, currency}` |

Rules:
- Money is **always** `{ amountMinor: integer, currency: ISO-4217 }`. No floats.
- `offerToken` is opaque and short-lived (default 15 min). The portal never trusts client-supplied prices; checkout re-prices via `reprice(token)`.
- Every offer carries `attribution { providerName, requiredText?, logoUrl? }` rendered verbatim in the UI (provider terms).

## 3. Canonical portal API used by clients

Client-facing endpoints (implemented by the portal, backed by adapters). Full OpenAPI: [AGGREGATOR_OPENAPI.yaml](AGGREGATOR_OPENAPI.yaml).

| Method & path | Purpose | Adapter calls behind it |
|---|---|---|
| `GET /api/v1/cities/search?q=&types=` | City/place autocomplete (city-first) | Elasticsearch + `autosuggest()` fan-out |
| `GET /api/v1/flights/search?cityId=&from=&to=&depart=&return=&adults=&children=&infants=&cabin=` | Flight offers for a city route | ES index + live `searchFlights()` per enabled provider |
| `GET /api/v1/stays/search?cityId=&checkIn=&checkOut=&rooms=&adults=&children=` | Stay offers in a city | ES index + `searchStays()` |
| `GET /api/v1/cars/search?cityId=&pickup=&dropoff=&at=` | Cab/car offers in a city | `searchCars()` (Skyscanner Car Hire / cab partners) |
| `POST /api/v1/offers/{token}/reprice` | Re-validate price before payment/handoff | `reprice()` |
| `POST /api/v1/bookings/holds` | Create hold (bookable providers) or register handoff (metasearch) | `createHold()` or `buildDeepLink()` |
| `POST /api/v1/bookings/{id}/confirm` | Confirm after payment | `confirmBooking()` |
| `POST /api/v1/bookings/{id}/cancel` | Cancel per provider policy | `cancelBooking()` |
| `GET /api/v1/bookings/{id}` | Status | `getBooking()` / PostgreSQL ledger |
| `POST /api/v1/webhooks/{provider}` | Provider notifications | `verifyWebhook()` + `parseWebhook()` |

Common conventions: `Idempotency-Key` header on all mutating calls; `X-Request-Id` echoed on every response; errors use the portal envelope `{ error: { code, message, details?, retryable } }` (see `schemas/error.schema.json`).

## 4. Cross-cutting adapter requirements

| Concern | Requirement |
|---|---|
| Timeouts | Per-provider: connect 500 ms, total 2–4 s for search fan-out; longer only for booking calls. Partial results are returned — one slow provider never blocks the page. |
| Circuit breaker | Per provider+endpoint: open after 5 consecutive failures or >50% errors over 1 min; half-open probe every 30 s. |
| Retries | Idempotent GETs and booking calls with idempotency keys: max 2 retries, exponential backoff with jitter (250 ms → 1 s). Never retry a non-idempotent provider call blindly. |
| Rate limits | Token-bucket per provider honouring published limits (e.g. Booking.com: 10,000 calls/min overall, far lower per-endpoint — 75/min on several OTA notification endpoints, 700/min on reservations summary; Skyscanner/MakeMyTrip per partner contract). On `429`, honour `Retry-After` and shed to cached/ES results. |
| Caching TTLs | Indicative prices: up to 1 h (SEO/browse). Live prices: 60–300 s. Content (property/place): 24 h–7 d. TTLs are declared in `capabilities()` and enforced by the adapter; stale prices are labelled indicative in the UI. |
| Auth | Server-side only, from secrets manager (env/KMS): Skyscanner API key; MakeMyTrip `partner-apikey` + `client-code` + IP allow-list; Booking.com machine-account credentials over TLS 1.2+ (PCI endpoints only on the secure host). Keys rotate without redeploy. |
| Raw archive | Every provider request/response archived to MongoDB `provider_raw_payloads` with `{providerId, endpoint, requestHash, status, fetchedAt, payload}` (secrets redacted) for dispute/audit replay. |
| Observability | Per-call structured log `{providerId, operation, latencyMs, status, offerCount}`; metrics + alerts on error rate, 429 rate, breaker state, deep-link conversion. |
| PII | Traveller PII sent to a provider only at hold/confirm or travel-request push, minimised to the provider's required fields, over TLS. Never logged. |

## 5. Error taxonomy (portal codes)

| Code | HTTP | Meaning | Client behaviour |
|---|---|---|---|
| `PROVIDER_TIMEOUT` | 504 | Provider exceeded its budget | Show partial results; retry button |
| `PROVIDER_RATE_LIMITED` | 429 | Provider quota hit | Serve cached/ES results; back off |
| `PROVIDER_UNAVAILABLE` | 502 | Breaker open / provider down | Degrade that provider silently |
| `PRICE_CHANGED` | 409 | Re-price differs from displayed price | Show new price, require re-confirmation |
| `OFFER_EXPIRED` | 410 | `offerToken` past TTL | Re-run search |
| `BOOKING_NOT_SUPPORTED` | 422 | Metasearch provider used for hold | Redirect via deep link instead |
| `PROVIDER_REJECTED` | 422 | Provider refused (sold out, policy) | Surface provider reason verbatim |
| `UPSTREAM_AUTH` | 500 | Our credentials rejected (config fault) | Ops alert; never shown to travellers |

Provider error codes are mapped in each adapter's `mapError()` and the raw code preserved in `details.providerCode`.

## 6. Data mapping & storage

| Step | Store | Content |
|---|---|---|
| 1. Archive | MongoDB `provider_raw_payloads` | Verbatim request/response (redacted) |
| 2. Normalise | MySQL catalogue | `properties`, `routes`, `cab_fleets/zones` keyed by `(provider_id, provider_entity_id)` |
| 3. Index | Elasticsearch | `flight_offers`, `stay_offers`, `car_offers`, `places` (city-first, geo-enabled) |
| 4. Embed | Qdrant | Property/city/experience vectors for semantic search & recommendations |
| 5. Transact | PostgreSQL | Holds, bookings, payments, ledger, idempotency keys, outbox events |

Identity resolution: `(providerId, providerEntityId) → canonicalId` mappings are stored in MySQL/PostgreSQL and never guessed by name. City scoping uses portal `cityId` everywhere (CITY_BOOKING.md).

## 7. Capability matrix

| Capability | Skyscanner | MakeMyTrip | Booking.com |
|---|---|---|---|
| Mode(s) | `METASEARCH` (+`AFFILIATE` links) | `TRAVEL_REQUEST`, `AFFILIATE` fallback | `DEMAND_API` (approved endpoints) |
| Flight search | Live + indicative prices | Via travel request / affiliate | — |
| Stay search | Live + indicative (Stays API) | Via travel request / affiliate | Demand-side availability per approval |
| Car search | Car Hire live/indicative | Cabs via partner programme | — |
| Content | Stays content, reviews, culture, geo, carriers | City codes issued by MMT team | Content APIs are supply-side; demand content per approval |
| Hold / confirm / cancel | Only if full-booking contracted; else deep-link handoff | Travel-request push/recall; booking inside myBiz | Per approved reservation endpoints |
| Webhooks | Per partner contract (if any) | Per corporate agreement | Connectivity notifications (supply-side); demand events per approval |
| Price caching | Indicative ≤1 h; live 60–300 s (per contract) | Per agreement | Per agreement; respect published endpoint limits |

> **Approval gate:** a provider mode flips from `MOCK` to live only when the commercial/partner approval is recorded in `capabilities()` with contract reference and date. Engineering must not fabricate provider endpoints beyond the official docs.

## 8. Binding — Skyscanner

**Base:** partner API base URL from the partner portal (per-account). Auth: API key header/query as issued. Locale/currency/market parameters on every search (`market`, `locale`, `currency`).

| Portal operation | Skyscanner API (official) | Notes |
|---|---|---|
| `autosuggest` | Autosuggest API | Place search for all verticals; map results to `CanonicalPlace` + portal `cityId` |
| `getPlace` / geo | Geo API, Culture API, Carriers API | Airports/cities/countries; supported markets, locales, currencies; carrier details |
| `searchFlights` | Flights Live Prices (real-time) / Flights Indicative Prices (SEO/browse) | Live for transactional search; indicative only for browse/city pages, labelled as such |
| `searchStays` | Stays Live Prices / Stays Indicative Prices | Formerly Hotels API |
| `searchCars` | Car Hire Live Prices / Indicative Prices (+ Car Hire Agents) | Map to `CarOffer`; cab operators remain a separate adapter |
| Stay content/reviews | Stays Content, Stays Reviews | Amenities, policies, photos, reviews → MongoDB content + ES documents |
| `buildDeepLink` | Affiliates Link (referrals) | Deep links carry partner attribution; booking completes in the Skyscanner/partner flow |
| `reprice` | Re-run live search for the same query and match `providerOfferId` | Price integrity without a native re-price endpoint |
| hold/confirm/cancel | — | `capabilities.bookable=false` unless a full-booking arrangement is contracted; portal returns `BOOKING_NOT_SUPPORTED` and hands off via deep link |

Adapter notes: honour the partner contract's display/attribution rules and indicative-price labelling; cache indicative results aggressively, live results briefly (§4).

## 9. Binding — MakeMyTrip

**Base:** myBiz corporate API base from the MakeMyTrip team. Auth: `partner-apikey` + `client-code` headers, `Content-Type: application/json`, **client IP allow-listed** by MakeMyTrip before go-live. No self-serve key signup exists — credentials are issued per agreement.

| Portal operation | MakeMyTrip API (official) | Notes |
|---|---|---|
| `pushTravelRequest` | `POST /corporate/v1/create/partner/travel-request` | Pushes an approved corporate request (flights + hotels) into myBiz |
| `recallTravelRequest` | `POST /internal/corporate/v1/update/partner/travel-request` | Recalls one service (`action: "recalled"`, `trfId`, `serviceId`) |
| `searchFlights` / `searchStays` (affiliate mode) | Partner/affiliate deep links | Interim consumer mode until a booking API is contracted |
| City codes | `cityCode` values issued by the MakeMyTrip team (e.g. `CTBLR`) | Stored in the adapter's mapping table; never invented |

**Push payload (portal → MMT)** — `deviceDetails {platform: ANDROID\|IOS\|DESKTOP, version}`, `travellerDetails.paxDetails[] {name, email, isPrimaryPax}`, `services.FLIGHT[] {serviceId, tripType: ONEWAY\|ROUND_TRIP\|MULTICITY, travelClass: ECONOMY\|PREMIUM_ECONOMY\|BUSINESS, paxDetails {adult, child{count,age[]}, infant}, journeyDetails[] {from{airportCode(IATA),cityName,countryCode,countryName}, to{…}, departureDate, arrivalDate}}`, `services.HOTEL[] {serviceId, cityCode, cityName, countryCode, checkin, checkout, roomDetailsPaxWise[] {adult, child{count,age[]}, infant}}`, `reasonForTravel {reason}`, `approvalDetails {approvalRequired, approverDetails[] {approvalLevel, name, emailId}}`, `trfId`.

Conventions imposed by the official API: **epoch milliseconds** for all dates; child age mandatory when `child.count > 0`; exactly one primary traveller whose email is registered with myBiz. Success response: `{ travelRequestUrl, status, statusCode: 200, responseCode: "600", message }` — the adapter stores `travelRequestUrl` + `trfId` on the PostgreSQL booking and returns the URL for traveller completion inside myBiz. Our `TravelRequestPush` schema mirrors this field-for-field (`schemas/travel-request-push.schema.json`).

Adapter notes: booking, payment and servicing happen inside myBiz for this mode; the portal owns the request lifecycle (push → deep-link/track → recall) and must reconcile `trfId` states on a schedule. PII minimisation applies — only the fields above leave our servers.

## 10. Binding — Booking.com

**Bases:** `https://supply-xml.booking.com` (non-PCI) and `https://secure-supply-xml.booking.com` (PCI / reservation retrieval & confirmation). HTTPS with TLS 1.2+ is mandatory; machine-account credentials are endpoint-scoped (endpoint-level access control). Formats: **OTA XML (2003B)**, **B.XML**, and **JSON** — different endpoints accept different formats, and a single flow must never mix OTA and B.XML. Allow-list by **domain name**, not IP.

**Critical scoping fact:** the Connectivity APIs are designed for partners *supplying* properties to Booking.com (push rates & availability, pull reservations, manage content). As a *demand* partner consuming Booking.com inventory for resale, our adapter may only call the endpoints our connectivity/demand agreement approves. The binding below therefore marks every operation with its required approval.

| Portal operation | Booking.com Connectivity surface | Approval / notes |
|---|---|---|
| `searchStays` (demand) | Demand/affiliate surface per agreement (not the supply push APIs) | Do **not** use supply-side ARI push endpoints for consumer search |
| Availability / rates sync (supply, future) | Rates & Availability API (`OTA_HotelInvNotif`, `OTA_HotelRateAmountNotif` in OTA/B.XML) | Only if we become a supply connectivity partner for own inventory |
| Reservations | Reservations API; Reservations Recovery API; Connectivity Notification Service | PCI host only; confirm via the same format started (OTA xor B.XML) |
| Property/room content | Property, Rooms, Facilities, Content, Photo APIs | Supply-side; demand-side content per approval |
| Reviews / messaging / reporting | Guest Review, Messaging, Reporting, Property scores, Market Insights APIs | Each is a separately enable-able connection type |
| `cancelBooking` | Reporting API (report/change reservations) | Per agreement + provider policy matrix |

Rate-limit discipline (published, Dec 2026 docs): 10,000 calls/min overall; 700/min reservations summary; **75/min** on `OTA_HotelDescriptiveContentNotif`, `OTA_HotelInvNotif`, `OTA_HotelProductNotif`, `OTA_HotelSummaryNotif`; 100/min hotel descriptive info and photo pending. Our per-provider token bucket (§4) is configured from `capabilities().rateLimits` and must stay below the strictest applicable endpoint limit. On `429`, back off and serve ES-cached offers.

Adapter notes: OTA/B.XML serialisation lives entirely inside this adapter; the rest of the portal only sees canonical JSON. Request bodies are UTF-8. Correct `Host`/base-URL pairing is enforced in code review (non-PCI vs PCI hosts are not interchangeable).

## 11. Security requirements (adapter-specific)

- Credentials only from the secrets manager; scoped per provider/mode; rotation supported without redeploy; never in logs, URLs that get logged, or the browser.
- MakeMyTrip: egress IP allow-listing is a go-live gate; alert if our egress IP changes.
- Booking.com: reservation/PCI calls only to `secure-supply-xml.booking.com`; TLS 1.2+ enforced; credentials least-privilege per endpoint group.
- Skyscanner: API key server-side; deep links contain no secrets.
- Webhooks (where offered): verify signature/shared-secret before parsing; reject unsigned payloads; store raw event in MongoDB.
- All provider traffic through the API gateway egress policy; mTLS to providers that support it.

## 12. Testing strategy

| Level | Requirement |
|---|---|
| Contract tests | Each adapter tested against recorded/sandbox fixtures per provider; canonical schema validation on every response (`schemas/`) |
| Mock adapter | `MOCK` mode implements the full contract so portal CI never needs live credentials |
| Sandbox gate | No mode flips to live without sandbox evidence attached to the PR + approval recorded in `capabilities()` |
| Chaos | Timeout/429/5xx injection per provider; verify breaker, partial results and `PRICE_CHANGED` flows |
| Reconciliation | Nightly job compares PostgreSQL booking states with provider states (by `providerBookingId`/`trfId`); mismatches alert ops |

## 13. Rollout checklist (per provider)

1. Contract/partner approval recorded (owner: Kartik Gurnani) · 2. Credentials in secrets manager, egress IP allow-listed where required · 3. Adapter in `MOCK` → sandbox → staging → 1% → ramp behind feature flag · 4. Attribution & TTLs verified in UI · 5. Dashboards/alerts live (latency, errors, 429s, conversion) · 6. Kill switch tested.

## 14. Open questions for reviewers

1. Skyscanner: confirm current partner-contract pricing-display and indicative-price labelling rules before enabling indicative mode on city pages.
2. MakeMyTrip: confirm whether consumer affiliate deep links remain available alongside myBiz corporate mode, and the exact `cityCode` mapping source of truth.
3. Booking.com: confirm which demand-side endpoints our agreement covers before implementing beyond deep links — supply-side push APIs must not be repurposed for consumer search.

## 15. References

- Skyscanner Travel APIs introduction & API catalogue — https://developers.skyscanner.net/docs/intro
- Skyscanner partner programme — https://www.partners.skyscanner.net/product/travel-api
- MakeMyTrip myBiz Travel Request API — https://mybiz.makemytrip.com/integrated-travel-solutions/travel-request-api
- Booking.com Connectivity APIs — https://developers.booking.com/connectivity/docs
- Booking.com Connectivity Portal — https://connect.booking.com/
