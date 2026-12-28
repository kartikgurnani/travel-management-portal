# Phase 2 plan — Live providers & India launch

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

Goal: a traveller can pay real money for a flight, a hotel, and a cab in launch cities, with trustworthy confirmations, refunds, and support operations behind it.

## Workstreams

### 2.1 Provider go-live (sequenced, flag-gated)
| Order | Provider | Mode at launch | Gate to proceed |
|---|---|---|---|
| 1 | MakeMyTrip | Affiliate/partner deep link + partner booking where terms allow | Partner terms signed; sandbox→live checklist; attribution verified |
| 2 | Booking.com | Partner API (hotels) | API access approved; rate/availability contract tests pass |
| 3 | Skyscanner | Affiliate (flights/hotels/cars) | Affiliate approval; price-display rules implemented |
| 4 | Google | Deep links + Places content; schema.org on portal pages | Places billing set; attribution strings in UI |
| 5 | Bing | Maps, geocoding, routing (cab ETA/distance) | Bing Maps key; quota/alerts set |
| 6 | Cab operators (per city) | Direct API/webhook per operator | Zone pricing signed off; driver/vehicle data model live |
Each adapter: contract tests → sandbox → staging → 1% traffic → ramp, with kill-switch flag and per-provider dashboards (latency, error rate, conversion).

### 2.2 Booking & money hardening
- Real payments via provider-hosted checkout (no card data touches our servers), webhooks with signature verification, idempotent retries.
- Refunds/cancellations per provider policy matrix; ledger reconciliation job (PostgreSQL) daily; finance alerts on mismatch.
- Invoices/tax documents, price-breakup display (base, taxes, fees, discount) in INR first, multi-currency in Phase 3.

### 2.3 City launch set
- Launch cities (suggested): Delhi NCR, Mumbai, Bengaluru, Goa, Jaipur, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad — each with gateways, hotel zones, cab zones, and curated content signed off.
- City page completeness checklist per city before its flag flips.

### 2.4 Platform readiness
- CDN (static, images, city pages) + WAF; API gateway rate limits and bot rules.
- Managed databases on the primary cloud (Multi-Cloud Manager); automated backups, PITR, restore drill; secrets in cloud KMS/vault.
- Observability: central logs, metrics, traces, uptime + booking-funnel alerts; on-call runbooks (payment failures, provider outage, refund stuck).

### 2.5 Launch gates (all must pass)
1. End-to-end real bookings in staging with live sandbox keys for every launch provider.
2. Refund + cancellation tested per provider; support macros ready.
3. Security review: dependency/container scans clean, secrets rotation tested, WAF in blocking mode for top rules.
4. Restore drill from backup in staging; rollback of the release rehearsed.
5. Legal/commercial: provider contracts, attribution, privacy policy, terms, refund policy published.

## Timeline shape (relative, not calendar-committed)
Weeks 1–2 provider contracts + adapters; 3–4 payments/bundles/admin; 5 CDN/security/observability hardening; 6 staging soak + load test; 7 controlled launch (1–2 cities) → ramp. Dates are set once partner approvals land — approvals are the long pole, so they start in Phase 1.
