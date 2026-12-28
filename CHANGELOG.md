# Changelog

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

Format follows Keep a Changelog. Releases use docs/releases/TEMPLATE.md.

## Unreleased

### Added
- Stakeholder presentation script for the multi-model AI price-verification layer and fallback routing (`docs/ai/AI_PRICE_VERIFICATION_PRESENTATION.md`): 12-slide talk track covering tiered routing (T0–T4), three-level fallback (within-tier model re-resolution, cross-path failover across Manus proxy / direct APIs / Vertex AI / Azure OpenAI / Azure AI Foundry, and graceful tier degradation), cost and privacy guardrails, and the pilot → shadow → flagged rollout.

#### How this helps end users
- **Prices you can trust:** fares shown from Skyscanner, MakeMyTrip, Booking.com and other providers are cross-checked before ranking — stale caches, duplicate listings, and currency mismatches are flagged instead of being silently ranked or hidden.
- **Honest price labels:** results carry provider price sources plus "price checked across N providers" timestamps, so travellers can see when a price was last verified and where it came from.
- **Plain-language explanations:** when two fares for the same flight or hotel differ, the portal explains why (fees, refundability, baggage) instead of leaving travellers to guess.
- **No AI surprises at checkout:** AI only checks and explains — the price charged always comes from the provider's own re-pricing, so the amount paid never changes because of a model.
- **Search that understands you:** natural-language city search ("beach city near Goa under ₹15k") resolves to real cities and real offers via the vector layer — never invented inventory.
- **Reliable even when a model is down:** multi-model fallback routing keeps price checks running across providers and clouds; if AI verification is unavailable, provider prices still display with their source labels and checkout is never blocked.

### Added
- Multi-model AI layer for cross-provider price checking: Manus AI, Gemini, Claude, ChatGPT/GPT, Meta AI (Llama) via Vertex AI and Azure OpenAI endpoints, tiered alias routing (T1–T4), live-catalog resolution, price-verdict schemas (`docs/ai/`).

### Added
- Aggregator adapter specification for Skyscanner, MakeMyTrip and Booking.com: canonical contract, OpenAPI sketch, sequence flows and JSON Schemas (`docs/integrations/`). See PR `feat/aggregator-adapter-spec`.

### Added
- Repository scaffold: architecture, roadmap, multi-database strategy, provider integration plan, city-wise booking model.
- GitHub templates: detailed PR template, issue forms (bug, feature, booking, integration, suggestion, feedback), release-note categories.
- Local data layer via docker-compose (PostgreSQL, MySQL, MongoDB, Elasticsearch, Redis, Qdrant, MinIO).
