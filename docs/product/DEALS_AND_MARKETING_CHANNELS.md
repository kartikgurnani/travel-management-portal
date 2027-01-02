# Travel deals showcase and marketing connections

**Status:** Product proposal with a fixture-based web preview. No hotel channel manager, CRM, marketing platform, supplier feed, or booking connection is configured. The preview does not contain live prices or bookable offers.

## Product goal

Give travellers one place to discover promoted flight, hotel, and trip ideas, with a focused cheap-flights page. The portal should turn approved supplier inventory and offers into clear, attributed listings, then hand each selected offer to the normal search and provider re-price flow.

The initial UI prototype is available at `/deals`. It uses fictional sample data to exercise the page layout and filters. It is not an offer feed or evidence of a discount.

## Traveller experience

- **Hot deal picks:** Curated cards for destination or trip ideas, with a clear category and travel window.
- **Cheap flights:** A route-focused list with origin, destination, travel dates, total fare, carrier, supplier, fare conditions, and freshness. Filters include origin, destination, date window, cabin, and permitted traveller options.
- **Deal detail:** Before redirecting or searching, show exact price scope (per person or trip), currency, taxes/fees, baggage and change/refund rules, quote time, expiry, supplier attribution, and applicable booking conditions.
- **No misleading savings:** Show a “was” price or percentage discount only when the provider supplies a permitted, comparable reference price and the comparison period and terms are clear. Do not manufacture scarcity, countdowns, “best price” claims, or savings from stale cached offers.
- **Current-price handoff:** A deal card is a discovery entry point. On selection, run a fresh search or re-price against the original supplier/offer token. If the amount, dates, availability, carrier, room, or material terms change, show the complete new quote and require the existing explicit-consent flow before booking.

“Cheapest” means the lowest currently comparable quote among the approved sources queried for the stated route, dates, passenger count, cabin, currency, and conditions. It never means the cheapest offer on the entire market unless the product can substantiate that scope.

## Integration roles

### Hotel channel managers

Treat a hotel channel manager as an accommodation inventory/offer source or distribution connection, not as a marketing CRM. The portal may ingest or publish hotel content, availability, rates, restrictions, and approved promotions only through an official API, partner feed, or contracted connection. Vendor selection remains open until commercial access, capabilities, synchronization rules, and terms are reviewed.

The adapter must preserve the underlying property/supplier identity, room/rate plan, date and occupancy rules, taxes and fees, cancellation terms, promotion windows, attribution, quote time, expiry, and original reference. It must reject incomplete or expired data. Availability and rates must be revalidated with the original supplier before a booking commitment.

### CRM and marketing platforms

CRM/marketing adapters support consented communication and campaign measurement. They are separate from supplier inventory and booking adapters. A future connector can receive a minimal allowlisted event set such as an opted-in user saving a deal, requesting a price alert, or completing a booking. It must not receive payment instruments, passport data, full itineraries, or unrelated search history.

Consent and suppression rules are authoritative in the portal. Marketing opt-out, deletion, and preference changes must propagate to connected platforms within the agreed window. Audience exports, campaign APIs, retention, residency, subprocessors, and unsubscribe behavior require privacy, security, and legal review. No campaign is sent from the current preview.

## Proposed architecture

1. **Offer ingestion:** Provider-specific hotel channel manager and travel supplier adapters fetch only approved content and offers. Each adapter declares scope, attribution, caching TTL, freshness, and booking/redirect capability.
2. **Normalization and validation:** Normalize into a deals read model while preserving source identity and policy metadata. Validate currency, total price, dates, traveller/occupancy assumptions, availability, promotion validity, and mandatory terms.
3. **Editorial and policy controls:** An authorized operator may feature an eligible offer. Policy checks enforce minimum freshness, market/locale, campaign dates, exclusions, attribution, and provider display terms. An expired offer is automatically hidden.
4. **Presentation:** The deals page serves curated and filterable listings. Search and deal pages remain separate from checkout; a card cannot create or alter an offer or booking.
5. **Consent-bound marketing events:** A narrow event publisher sends approved events to the configured CRM only after consent checks and payload minimization. It does not send raw queries or booking/payment data by default.
6. **Measurement:** Attribute impression, click, search handoff, provider re-price outcome, and booking conversion with consent-aware analytics. Separate commercial reporting from traveller-identifiable marketing data.

The existing provider adapter, search, pricing, and booking boundaries remain in force. No scraping of supplier or hotel sites is permitted. Use official interfaces and approved contracts.

## Illustrative deal read model

A future deal record should carry at least:

| Field group | Required data |
|---|---|
| Identity | Deal ID, deal type, provider, supplier/property/carrier identity, provider offer reference |
| Route or stay | Origin/destination city and gateway, travel dates or stay dates, passenger/occupancy and cabin/room scope |
| Price | Integer minor-unit amount, ISO currency, total/per-person basis, taxes/fees inclusion, comparison-price provenance if applicable |
| Terms | Baggage, fare/room conditions, cancellation/refund rules, exclusions, promotion eligibility |
| Freshness | Retrieved time, provider expiry or policy-derived expiry, last validation time, source quote revision |
| Display | Approved title/description, attribution, canonical handoff URL, locale, editorial placement and campaign window |
| Controls | Active/expired state, feature flag, consent/personalization eligibility, audit metadata |

Amounts use integer minor units and explicit currency codes. Provider-returned terms and quote references are not rewritten by generated marketing copy.

## Phased delivery

| Stage | Scope | Exit criteria |
|---|---|---|
| 0 — Prototype | `/deals` route, accessible category/destination filters, fictional fixtures, persistent sample-data disclosure. | No live-price implication; desktop/mobile and automated checks pass. |
| 1 — Supplier-backed deals | Select approved flight/hotel sources; build read-only deal ingestion and provider attribution. | Contract/terms approved; freshness, invalidation, quota, and provider re-price tests pass. |
| 2 — Editorial merchandising | Operator review, placement controls, campaign windows, and expiry automation. | Expired or non-compliant deals cannot be published; audit trail and rollback work. |
| 3 — CRM connection | Select CRM/marketing platform and event allowlist; implement consent/suppression synchronization. | Privacy/security/legal review, deletion/opt-out tests, and data-flow controls pass. |
| 4 — Production rollout | Feature flags, source/market cohorts, analytics, cost and conversion monitoring. | No misleading pricing, privacy, attribution, or stale-offer defects in staged rollout. |

## Acceptance criteria

- [ ] Every preview fixture is visibly labelled as sample data and no UI implies a live quote, validated discount, or available booking.
- [ ] Search, category, and destination filters are keyboard and screen-reader accessible; empty results are explained.
- [ ] Live listings show the required provider/supplier identity, quote time, price basis, currency, and material fare/stay conditions.
- [ ] Expired or invalid offers are not shown as current; provider errors produce a clear unavailable state.
- [ ] Selecting an offer initiates a fresh supplier check or a permitted provider handoff; the UI never bypasses re-pricing or required consent.
- [ ] Hotel channel manager data is accepted only from an approved official or contracted source; supplier identity and terms are preserved.
- [ ] CRM events are allowlisted, consent-gated, minimized, access-controlled, and subject to retention/deletion and suppression behavior.
- [ ] No marketing adapter receives card data, passport information, or unnecessary traveller details.
- [ ] Provider attribution, caching, and display restrictions are enforced per adapter.
- [ ] Per-provider quotas, timeouts, kill switches, audit events, and expiry/invalidation monitoring are available before production rollout.

## Open decisions

- Which hotel channel manager partners will be pursued and whether each connection is for inventory ingestion, promotion distribution, or both.
- Which CRM/marketing platform is preferred and which jurisdictions, consent rules, and data residency apply.
- Which travel suppliers can provide approved deal feeds and what price-comparison evidence their contracts permit.
- Whether deal placements are editorial, sponsored, affiliate-ranked, or personalized; disclose commercial placement and keep ranking rules auditable.
- Production freshness, availability, conversion, and cost targets by provider and market.
