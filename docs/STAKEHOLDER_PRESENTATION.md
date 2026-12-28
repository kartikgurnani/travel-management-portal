# Stakeholder presentation script — Travel Management Portal

Copyright (c) 2026 Kartik Gurnani. All rights reserved. Owner & presenter: Kartik Gurnani.
Deck: 12 slides (PPTX). This script mirrors the deck slide-by-slide with talking points, timing (~20 minutes + Q&A), and anticipated questions. Release notes for the deck: see § Release notes at the end.

## Slide 1 — Cover: Travel Management Portal
**Say:** "One portal where a traveller picks a city first — then books flights to it, hotels in it, and cabs within it. Owned outright by Kartik Gurnani, architected to scale from launch day to multi-cloud."
Timing: 30 seconds. Point to the public repository link on the slide.

## Slide 2 — The problem & the city-first idea
**Say:** Today travellers juggle five tabs: flights in one app, hotels in another, cabs in a third, and city information in a fourth. Our answer is a city page that holds the whole trip: flights *to* the city, hotels *in* the city, cabs *within* the city, plus experiences — separately or as one bundle. That is the product wedge: organise around the destination, not the vertical.

## Slide 3 — Architecture at a glance (diagram)
**Say:** Walk left to right. Travellers and admins enter through the API gateway. One modular backend — identity, cities, search, providers, booking, payments — does the work. Providers sit behind adapters on the right. Workers keep search and recommendations current underneath. Emphasise: the booking core never depends on any single provider or cloud.

## Slide 4 — Why this scales
**Say:** Three scaling stories. One, the API tier is stateless — add replicas as traffic grows. Two, search and vectors scale on their own hardware, so a search spike never slows checkout. Three, background workers absorb provider-sync and indexing peaks asynchronously. CDN edge caching serves city pages near the traveller. We scale by adding capacity where the load actually is — triggers are measured (p95 latency, queue lag), not guessed. Detail: docs/SCALABILITY.md.

## Slide 5 — Multi-database strategy
**Say:** Each database has one job. PostgreSQL owns money and bookings — strong consistency where correctness matters. MySQL holds the provider catalogue. MongoDB archives raw provider payloads and itineraries. Elasticsearch powers search. Qdrant — our vector database — powers semantic search and recommendations. Redis caches and queues. One owner per fact, no cross-database joins, and derived stores can always be rebuilt. That discipline is what keeps six databases simple instead of chaotic.

## Slide 6 — Provider integrations
**Say:** Google, Bing, Skyscanner, MakeMyTrip, Booking.com — plus cab operators and more — all plug into one adapter contract. Be straight about access: some providers offer full booking APIs to partners, some offer affiliate links, Google is metasearch plus Places content. The adapter model lets each provider start as a deep link and graduate to a full API without rewriting checkout. Attribution, caching, and price-display rules are enforced in the adapter — compliance by construction.

## Slide 7 — Phase 2 plan (detailed)
**Say:** Phase 2 is the India launch: live providers in sequence (MakeMyTrip, Booking.com, Skyscanner, Google, Bing, then city cab operators), real payments with provider-hosted checkout, refunds and invoices, city bundles, and an admin ops console. Launch cities first — Delhi NCR, Mumbai, Bengaluru, Goa, Jaipur and five more — each passing a completeness checklist. Hard gates before money moves: contract tests, refund drills, security review, backup-restore drill. Full plan: docs/PHASE2_PLAN.md.

## Slide 8 — Multi-cloud: Azure, AWS & GCP
**Say:** We run cloud-agnostically and operate all three clouds from my separate Multi-Cloud Manager repository — landing zones, managed databases, CDN, WAF, secrets, budgets. Launch runs primary-cloud production with a standby; active-active across clouds is a Phase 4 decision once operations are mature. No cloud SDKs in application code, so switching or adding a cloud is an infrastructure exercise, not a rewrite.

## Slide 9 — Security & protection services
**Say:** Defence in depth. Edge: CDN, WAF, bot management, DDoS absorption. API: OAuth/JWT, rate limits, validation, audit logs. Payments: provider-hosted, so card data never touches us. Cloud: private data subnets, KMS encryption, vaulted secrets with rotation. Supply chain: dependency, container, and secret scanning in CI. Detail: docs/SECURITY_ARCHITECTURE.md.

## Slide 10 — Code safety on GitHub
**Say:** `main` is protected — nothing merges without a pull request, owner review on sensitive paths, and green CI plus security scans. Detailed PR and release templates force every change to declare its database, provider, and security impact. Signed releases, protected tags, secret scanning on push. The repository being public is a feature: customers and partners can verify our process. Detail: docs/CODE_SAFETY.md.

## Slide 11 — Community features
**Say:** Suggestions, feedback, feature requests, booking help, and provider requests all have a front door today — GitHub Discussions and structured issue forms — triaged weekly into the roadmap and credited in release notes. In-portal, Phase 3–4 adds reviews, saved and shared itineraries, Q&A, and loyalty. Community input is a roadmap input, not a suggestion box.

## Slide 12 — Roadmap, release notes & the ask
**Say:** Recap the phases: foundation done; core platform next; Phase 2 launch; then scale, intelligence, and expansion — trains, buses, packages, mobile apps. Release notes ship with every release using our template: highlights, city and provider changes, breaking changes, upgrade and rollback steps. The ask today: approve the Phase 2 provider-partnership track so commercial approvals (the long pole) run in parallel with engineering. Close on ownership: one owner, one architecture, every cloud.

## Anticipated stakeholder questions
- **"Why six databases — isn't that complex?"** Each solves a distinct access pattern; the rules (one owner per fact, rebuildable derived stores) keep it manageable, and docker-compose runs the whole stack locally.
- **"What if a provider API approval stalls?"** The adapter starts in affiliate/deep-link mode; checkout never blocks on any single provider.
- **"Why multi-cloud on day one?"** We are cloud-agnostic from day one and operationally multi-cloud via the manager repo; active-active traffic is phased in only when justified.
- **"How do refunds work?"** Per-provider policy matrix in the adapter; ledger reconciliation runs daily in PostgreSQL; mismatches alert finance.
- **"Is the code safe to open-source-visibility?"** The repo is public for transparency; the licence remains proprietary — all rights reserved to Kartik Gurnani. Visibility ≠ licence.

## Release notes (this presentation pack)
- Repository made public: https://github.com/kartikgurnani/travel-management-portal
- Docs added: PHASE2_PLAN, MULTI_CLOUD, SECURITY_ARCHITECTURE, CODE_SAFETY, SCALABILITY, COMMUNITY_FEATURES, STAKEHOLDER_PRESENTATION; ROADMAP expanded (Phases 0–4 + cross-cutting tracks).
- Deck: 12-slide stakeholder PPTX with speaker notes (this script).
