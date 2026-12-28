# Aggregator sequence flows

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

## 1. City search with live fan-out

```mermaid
sequenceDiagram
  participant U as Traveller
  participant GW as API Gateway
  participant S as Search module
  participant ES as Elasticsearch
  participant SK as Skyscanner adapter
  participant BK as Booking.com adapter
  participant MM as MakeMyTrip adapter
  U->>GW: GET /flights/search?cityId=goa&from=BOM&to=GOI&depart=2027-01-10
  GW->>S: validated request (X-Request-Id)
  S->>ES: indexed offers for cityId
  S->>SK: searchFlights (live, 3s budget)
  S->>BK: searchStays (approved endpoints only)
  S->>MM: affiliate/travel-request availability
  SK-->>S: live offers + deep links
  BK-->>S: offers (or timeout → partial)
  MM-->>S: indicative offers
  S-->>U: merged, deduped, priced in traveller currency, with attribution
```

## 2. Bookable flow (DEMAND_API provider)

```mermaid
sequenceDiagram
  participant U as Traveller
  participant B as Booking module (PostgreSQL)
  participant A as Adapter
  participant P as Payment provider
  U->>B: POST /bookings/holds {offerToken} (Idempotency-Key)
  B->>A: reprice(offerToken)
  A-->>B: current price (changed? → 409 PRICE_CHANGED)
  B->>A: createHold(...)
  A-->>B: HELD + expiry
  B->>P: charge (provider-hosted checkout)
  P-->>B: payment confirmed
  B->>A: confirmBooking(holdId, paymentRef)
  A-->>B: CONFIRMED + providerBookingId/PNR
  B-->>U: confirmation; outbox event → notifications + itinerary
```

## 3. Metasearch handoff (Skyscanner) and travel-request push (MakeMyTrip)

```mermaid
sequenceDiagram
  participant U as Traveller
  participant B as Booking module
  participant SK as Skyscanner adapter
  participant MM as MakeMyTrip adapter (myBiz)
  U->>B: choose Skyscanner offer
  B->>SK: buildDeepLink(offer, ctx)
  SK-->>B: attributed deep link
  B-->>U: redirect (booking completes in partner flow)
  U->>B: choose MakeMyTrip corporate option
  B->>MM: pushTravelRequest (partner-apikey, client-code; epoch-ms dates)
  MM-->>B: {travelRequestUrl, trfId, responseCode 600}
  B-->>U: myBiz completion link; state tracked by trfId
  U->>B: cancel request
  B->>MM: recallTravelRequest(trfId, serviceId, action=recalled)
```

## 4. Failure handling

- Provider timeout/429/5xx → circuit breaker per provider; ES-cached offers served with `priceKind` labelling.
- Price drift at re-price → `409 PRICE_CHANGED`; traveller re-confirms; ledger never charges the stale price.
- Payment succeeds but confirm fails → compensating action: retry confirm with idempotency key, else void/refund and alert ops.
- Webhook arrives before confirm response → signature-verified event reconciles booking state (PostgreSQL is truth; provider state is evidence).
