# Monthly flight-price calendar

**Status:** Fixture-based traveller UI prototype and product specification. There is no live airline/provider search connection, fare feed, availability check, price alert, or booking integration in this feature yet.

## Product goal

Let a traveller choose any supported origin city and destination city, select a month, scan the lowest comparable fare for each departure date, and compare the lowest fares observed for available airlines on that same search scope. Selecting a day should reveal the flight options and fare conditions behind the calendar price.

The initial UI route is `/flight-calendar`. It uses deterministic fictional fixtures with fictional carrier names. It does not represent live routes, market prices, availability, or bookable offers.

## Traveller flow

1. Choose an origin and destination city from the supported city catalogue. Each resolves to eligible airports/gateways; airport-level results retain the selected city context.
2. Select a month, trip type, passenger count, cabin, and currency. The prototype currently demonstrates one-way INR fixture data; round-trip and other currencies require a corresponding provider contract and conversion policy.
3. View a month grid with one lowest comparable total-fare sample for each departure date. Days with no valid result show no price rather than an inferred fare.
4. Filter the month by airline. Each date then shows that carrier's lowest comparable fare where a sample exists.
5. Compare the lowest fare shown per carrier across the selected month. This is only a scoped provider result, not a claim that the carrier or portal has exhaustively searched the market.
6. Select a date to inspect carrier, schedule, stops, baggage, fare family, taxes/fees, refund/change terms, provider/source, quote time, and expiry.
7. Continue to a provider handoff or booking flow only after a fresh query or re-price confirms the chosen offer. Any amount or material-term change requires explicit consent under the existing price verification and repricing policy.

## Search scope and comparison rules

A calendar comparison is valid only for a fixed search scope: origin/destination city pair and gateways, month, trip type, passengers, cabin, currency, and required filters. Do not compare fares that have different passenger counts, cabin, currencies, tax inclusion, baggage, or material fare conditions as though they were equivalent.

“Cheapest airline this month” means the lowest comparable fare returned for that airline within the selected route, date month, traveller/cabin scope, source set, and freshness window. Show the scope and sources queried. If a carrier is missing for some dates or providers are unavailable, show partial coverage instead of implying completeness.

For code-share flights, retain both marketing and operating carrier identities where provided. Normalize totals to integer minor units plus ISO currency. A display conversion never replaces the provider amount used at checkout. Split-ticket fares and self-transfers must be labeled separately because their baggage, connection, and disruption terms differ.

## Proposed data contract

Each calendar fare should carry:

- `originCityId`, `originAirportCode`, `destinationCityId`, `destinationAirportCode`;
- departure date and timezone; return date or stay-length scope for round trips;
- passenger mix, cabin, fare family, and requested filters;
- marketing carrier, operating carrier, flight segments, stops, and local departure/arrival times;
- total amount in integer minor units, ISO currency, taxes/fees inclusion, baggage and material fare terms;
- source provider, original offer token/reference, provider quote revision, retrieved time, and expiry;
- freshness/coverage status and attribution/display policy metadata.

Every daily cell must be derived from eligible offers with the same comparison scope. Cache keys include the complete scope and provider policy. Cache lifetime cannot exceed the provider's permitted TTL or quote freshness. A stale result must be hidden or labeled stale; never carry yesterday's price forward as today's price.

## Architecture and limits

- Use the existing search/provider adapter boundary. Query only official APIs, partner/affiliate feeds, or contracted providers; do not scrape airline or consumer travel pages.
- Prefer provider flexible-date/calendar APIs when available. If only date-specific queries are permitted, use bounded concurrency, quotas, timeouts, and provider-specific rate limits. If the monthly coverage budget is exceeded, return partial coverage with an explanation.
- Keep provider credentials on the server. The browser receives normalized display data and opaque offer references, never provider secrets.
- Keep the calendar search index separate from the transactional booking ledger. Search/cache data may be eventually consistent; checkout uses the original provider adapter and a fresh quote.
- Do not call an AI-generated price a fare. Models may explain or categorize source data only; provider quotes remain authoritative for price and availability.
- Add feature flags by provider, market, locale, and user cohort, plus per-provider kill switches and monitoring for coverage, staleness, error rate, and cost.

## Accessibility and responsive behavior

Use a semantic grid/table structure with weekday headers. Date buttons must be keyboard operable, expose the full date and fare to assistive technology, and announce selection changes. Do not use color as the only indicator for lowest, selected, stale, or unavailable cells. At narrow widths, retain readable date/price labels and avoid horizontal page overflow. Respect reduced-motion preferences and allow a list view as a later enhancement if the grid is difficult to use with assistive technology.

## Delivery stages

| Stage | Work | Exit criteria |
|---|---|---|
| 0 — UI fixture | `/flight-calendar` route, route/month/airline selectors, date grid, selected-day results, carrier comparison, sample-data warning. | Deterministic, fictional fixtures; date calculations, filtering, mobile layout, keyboard use, and empty states pass. |
| 1 — Provider evaluation | Confirm official calendar/date-search capabilities, commercial access, supported markets, attribution, cache TTL, query quotas, and display rights. | Product, provider, security, and privacy reviews approve each integration. |
| 2 — Read-only live search | Query allowed provider routes; normalize comparable totals and conditions; show coverage and freshness. | Contract tests, parity/comparison tests, latency/cost limits, stale-data tests, and provider attribution pass. |
| 3 — Offer selection | Open exact date/airline results and hand off or proceed through the existing quote confirmation path. | Original-provider re-price, quote change consent, expiry, and fail-closed tests pass. |
| 4 — Rollout | Feature-flag by market and provider; monitor usage, result coverage, stale fares, provider errors, and conversion. | Staged go/no-go approval and operational rollback procedures are complete. |

## Acceptance criteria

- [ ] Any supported origin/destination city pair can be selected; unsupported pairs give a clear no-coverage state.
- [ ] Month selection generates the correct local dates, weekday alignment, and leap-year length.
- [ ] Each priced day uses the lowest eligible fare for the exact search scope, including the selected airline filter.
- [ ] Monthly carrier comparison is derived from those same eligible results and clearly labeled as limited to sources queried.
- [ ] Prices are ordered and compared using exact integer minor units and currency; no binary floating point or rounded-label comparison is used.
- [ ] Missing, stale, expired, partial, and unavailable results are distinguishable and are never rendered as current valid quotes.
- [ ] Selecting a date displays the fare details and links to the source offer or a fresh provider search.
- [ ] A provider price or material-term change before booking requires explicit consent; unavailable or malformed re-pricing blocks checkout.
- [ ] Provider attribution, caching restrictions, and data retention/display rules are applied by source.
- [ ] Search requests obey per-provider quotas and budgets; provider failures cannot cause unbounded date fan-out.
- [ ] Calendar interaction works with keyboard and screen readers and remains legible on mobile widths.
- [ ] All prototype fares and carrier labels remain visibly fictional until live provider integration is separately approved.

## Open decisions

- Initial launch cities, airport mapping rules, and whether “anywhere” means an airport set, a region, or a supported-market list.
- One-way and round-trip support at launch, including return-date or trip-length UX.
- Supported provider APIs/affiliate feeds, query limits, fare families, code-share handling, cache rules, and attribution.
- Market/currency conversion policy and how taxes, baggage, and fare conditions are made comparable.
- Freshness SLOs and budgets for monthly searches; provider coverage may differ by route and month.
- Whether to add fare alerts and saved searches after the calendar's live data and privacy controls are established.
