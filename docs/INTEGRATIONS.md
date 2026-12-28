# Provider integrations

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

## Honest starting point

Not every travel brand offers a public booking API. Some offer partner-only APIs, some affiliate/deep-link programmes, and some metasearch surfaces with no bookable API at all. This portal integrates each provider **through its official channel** — API, partner programme, or affiliate deep link — enforced by the adapter layer. It does not scrape sites against their terms.

## Provider map

| Provider | What exists today | Portal integration | Products |
|---|---|---|---|
| **MakeMyTrip** | Partner/affiliate programmes; no self-serve public booking API | Affiliate/partner adapter (deep link + booking where partner terms allow); API adapter when partner access is granted | Flights, hotels, cabs, holiday packages |
| **Booking.com** | Demand/API partnership for approved partners | Partner API adapter (availability, rates, booking) once approved; affiliate deep links meanwhile | Hotels/stays |
| **Skyscanner** | Affiliate APIs for approved partners; metasearch | Affiliate adapter (search/redirect + attribution); live-price features per partner terms | Flights, hotels, car hire |
| **Google** (Flights, Hotels, Travel) | No bookable public API; Google Travel is metasearch. Places API for place data | Deep-link "view on Google" handoff + Places content (photos, place IDs, ratings) for city pages; structured data (schema.org) so the portal itself appears in Google surfaces | Flights, hotels, places/city content |
| **Bing** (Microsoft Travel / Maps) | Bing Maps APIs; travel metasearch surfaces | Bing Maps for map tiles, geocoding, routing (cab ETAs, airport distances); deep-link handoff where applicable | Maps, city content, cabs routing |
| **Additional providers** (roadmap) | Varies: GDS/NDC airline APIs, hotel wholesalers, cab aggregators (e.g. local city operators), train/bus aggregators | Same adapter contract; onboarded per provider via the integration-request issue template | Flights, hotels, cabs, trains, buses, experiences |

Access note: partner/affiliate approval, contracts, and credentials are commercial steps owned by Kartik Gurnani. The codebase is built so each provider can start in **mock/sandbox**, then flip to affiliate, then to full API, without touching the booking core.

## The adapter contract

Every provider implements one interface (TypeScript sketch in `packages/provider-sdk`):

```
searchFlights(query) / searchHotels(query) / searchCabs(query)
getFareDetails(token)            // re-price before payment
createHold(booking) / confirmBooking(id) / cancelBooking(id)
getBooking(id) / handleWebhook(event)
attribution()                    // required logos/links/disclaimers per provider terms
capabilities()                   // live vs indicative prices, caching TTL, sandbox support
```

Normalised output schemas: `FlightOffer`, `HotelOffer`, `CabOffer`, `BookingConfirmation`. Raw provider payloads are archived verbatim in MongoDB before normalisation.

## Compliance built into the layer
- Per-provider caching TTLs and price-display rules from `capabilities()`.
- Required attribution rendered with every result from that provider.
- Rate limiting, timeouts, and circuit breakers per provider; one slow provider never blocks the page.
- No storage of provider credentials outside the secrets manager; keys never reach the browser.

## Adding a provider
1. Open a *Provider integration request* issue (see `.github/ISSUE_TEMPLATE/integration_request.yml`).
2. Implement the adapter against the sandbox/mock, add contract tests.
3. Record terms (TTL, attribution, cancellation) in `capabilities()` and this doc.
4. Ship behind a feature flag; monitor conversion and error rates before ramp-up.

## AI-assisted price verification

Aggregator results are verified across providers by the multi-model AI layer (Manus, Gemini, Claude, ChatGPT, Meta AI via Vertex AI / Azure OpenAI endpoints): T1 extraction → T2 verification → T3 premium judging, with adapter re-price remaining authoritative for charges. See [MULTI_MODEL_AI_LAYER.md](ai/MULTI_MODEL_AI_LAYER.md).
