# Stakeholder presentation script — multi-model AI price-verification layer & fallback routing

Copyright (c) 2026 Kartik Gurnani. All rights reserved. Owner & presenter: Kartik Gurnani.

Companion deck: the 12-slide stakeholder deck in [../STAKEHOLDER_PRESENTATION.md](../STAKEHOLDER_PRESENTATION.md) covers the whole portal. This script is a focused 15-minute walkthrough of one slice of it — the multi-model AI layer that checks travel prices — for stakeholders who need to understand *why* we use several AI models, *how* prices stay trustworthy, and *what happens when a model or provider is unavailable*. Design detail: [MULTI_MODEL_AI_LAYER.md](MULTI_MODEL_AI_LAYER.md) · [model-router.config.json](model-router.config.json) · [PROVIDER_ENDPOINTS.md](PROVIDER_ENDPOINTS.md).

> **One-line takeaway for the room:** "AI helps us *check and explain* prices; only the providers' own re-pricing sets the price a traveller pays."

---

## Slide 1 — The problem: the same trip, three different prices

**Say:** "A traveller searches a city trip and sees one fare on Skyscanner, a different one on MakeMyTrip, and a third on Booking.com. Are the differences real — different refund rules, baggage, taxes — or stale caches and display errors? Today the traveller has to guess. Our job is to check every price across every provider before we rank it, explain the differences in plain language, and never hide a cheaper legitimate fare."

Timing: 45 seconds. Land the pain: price confusion is a trust problem, not a display problem.

## Slide 2 — What the AI layer does (and what it must never do)

**Say:** "The AI layer sits *around* the provider data — it never invents a price. It normalises messy fare text into structured fields, spots near-duplicates and currency mismatches, compares the same route or property across providers, explains *why* prices differ, and ranks offers by traveller preference. What it must never do: create or alter a price, suppress a cheaper legitimate offer, or promise a 'guaranteed lowest price' without re-pricing at the provider."

Emphasise the hard boundary: the final charged price always comes from the provider adapter's own re-price step and is recorded in the PostgreSQL ledger. AI output is advisory and always carries the model, a confidence score, and a timestamp.

## Slide 3 — One router, every known model family

**Say:** "We asked for Manus AI, Gemini, Claude, ChatGPT, and Meta AI — and each one reaches us through a different door. Manus gives us an OpenAI-compatible proxy with a live catalogue of GPT and Gemini models. ChatGPT-class models also come direct from OpenAI. Gemini runs in production on Vertex AI. Claude comes direct from Anthropic and through Vertex AI's Model Garden. Meta's Llama models run on Vertex Model Garden and Azure AI Foundry. And Azure OpenAI gives us GPT deployments under Microsoft's enterprise controls."

Point at the access-path table in [PROVIDER_ENDPOINTS.md](PROVIDER_ENDPOINTS.md). Two honesty notes stakeholders appreciate: model IDs are never hardcoded — they are resolved from each provider's live catalogue at runtime, and deprecated models are excluded automatically; and consumer chat apps are never scraped — only official APIs, proxies, and cloud endpoints are used.

## Slide 4 — The multi-layer routing idea: cheap first, premium only for disputes

**Say:** "Sending every price check to the most expensive model would burn budget for no benefit. So the router works in tiers. Tier 0 is plain deterministic code — currency checks, duplicate keys, staleness — no AI at all. Tier 1 is a fast, cheap model that extracts and normalises fares at volume. Tier 2 is a balanced model that verifies disagreements between providers. Tier 3 is a premium reasoning model — used only when Tier 1 and Tier 2 still disagree, or for high-value bookings — and it has a hard daily budget cap. Tier 4 handles embeddings for semantic search, with dedicated embedding models, never a chat model."

The escalation rule is the cost story: every Tier 1 answer must pass strict JSON-schema validation and a confidence threshold (0.80; Tier 2: 0.85). Failures escalate one tier at a time, one item per call, and every escalation is logged with its cost.

## Slide 5 — Walking through one price check, end to end

**Say:** "A traveller searches Goa for a weekend. We fan out live to Skyscanner, MakeMyTrip, and Booking.com, archive the raw payloads, and index the canonical offers. The cheap Tier 1 model normalises fare rules and flags anomalies — say, one provider's fare jumped 40% overnight. Only that anomaly goes to Tier 2 for verification. If the two providers still disagree and the booking is high-value, a premium Tier 3 judge makes the final advisory call. The traveller sees ranked offers, honest labels like 'provider price' versus 'checked price', a plain-language explanation of differences, and a 'price checked across 3 providers, 12 minutes ago' stamp — only when a check actually ran."

Reference the sequence diagram in [MULTI_MODEL_AI_LAYER.md](MULTI_MODEL_AI_LAYER.md) §5. Nightly workers repeat this sweep for top city routes so checks stay fresh without burdening live searches.

## Slide 6 — Fallback routing: what happens when a model or provider is down

**Say:** "This is the slide operations cares about. Fallback works at three levels. First, *within a tier*: if the preferred model on a path fails — timeout, rate limit, or it has been deprecated out of the live catalogue — the router re-resolves the alias against the other reachable paths and picks the next model that meets the same capability bar: tools and strict JSON-schema output. Second, *across providers*: the same family is often reachable two ways — Gemini via the Manus proxy *and* via Vertex AI; GPT via OpenAI direct *and* via Azure OpenAI deployments; Claude direct *and* via Vertex Model Garden. Losing one path never loses the family. Third, *across tiers*: if a whole tier is unavailable or its budget is exhausted, traffic degrades gracefully — Tier 3 falls back to the Tier 2 verdict, Tier 2 to Tier 1 plus deterministic checks, and if AI is entirely unavailable the portal still shows provider prices with their source labels. Search and checkout never block on AI."

Supporting detail for the room, if asked:

- **Per-path and per-alias kill switches** let operations cut any provider or tier instantly without a redeploy; budget alerts fire at 50%, 80%, and 100%.
- **Every verdict records the exact live model ID, path, tokens, cost, and latency** in PostgreSQL (`ai_invocations`, versioned `ai_model_routes`), so "which model checked this price on date X?" is always answerable — including during an incident.
- **Catalogue drift is handled automatically:** when a provider retires a model, the router drops it from resolution; when a cheaper capable model appears, aliases pick it up on the next refresh.
- **Family quirks are encoded once, centrally** — token-limit and reasoning-parameter differences between OpenAI, Gemini, and Claude are applied by the router from live catalogue metadata, so feature code never breaks when routing changes.

## Slide 7 — Why multi-provider access also protects price integrity

**Say:** "Fallback routing is not just an uptime feature — it is a fairness feature. Because the same check can be verified by an independent model family on an independent cloud, a single provider's stale cache or a single model's bad day cannot quietly steer travellers to a worse price. And because AI verdicts are advisory-only — the adapter re-prices with the provider before checkout, and PostgreSQL owns the ledger — no model, however capable, can change what a traveller is charged."

## Slide 8 — Cost, safety, and privacy guardrails

**Say:** "Three guardrails keep this responsible. Cost: per-tier daily budgets, per-call output caps, and a hard cap on premium judging — cheap models do the volume, premium models judge disputes. Privacy: prompts contain offer facts — prices, routes, policies — never traveller personal data or payment details; all credentials live server-side in the secrets manager, rotatable without redeploy. Compliance: provider attribution and price-display rules from the aggregator spec still apply, and every AI explanation in the traveller UI is labelled as such, with the provider price source always visible."

## Slide 9 — How we roll this out safely

**Say:** "We do not switch this on and hope. Step one: a pilot on 50 real searches per tier, scoring AI verdicts against provider ground truth and measuring cost per check. Step two: shadow mode — the router runs on live traffic but changes nothing; we compare its verdicts silently. Step three: flagged enablement per city and per provider, with kill switches tested before anyone depends on them. Step four: ongoing weekly catalogue reviews and a monthly premium-model audit sample."

## Slide 10 — What travellers will notice

**Say:** "For end users the change is deliberately quiet but tangible: fewer stale or duplicate fares in results, honest 'price checked across providers' timestamps, plain-language explanations of why two fares for the same flight differ, and semantic city search — 'a beach city near Goa under fifteen thousand rupees' returning real cities and real offers, never invented inventory. The price charged never changes because of AI; what changes is how much checking and explaining stands behind it."

## Slide 11 — Open decisions for this group

**Say:** "Three decisions we need from stakeholders. One: primary regions for Vertex AI and Azure OpenAI in production, balancing data residency against check latency. Two: the premium tier's daily budget cap and the booking-value threshold that triggers premium judging. Three: whether the public transparency page listing the model families we use launches with the feature or in Phase 3."

## Slide 12 — The ask and close

**Say:** "The ask: approve this design and the pilot budget so engineering can run the 50-search pilot and shadow mode in parallel with provider onboarding. To close: one router, every known model family, cheap models for volume and premium models for disputes, fallback at every level — and a hard rule that AI advises while providers price. That is how travellers get prices that have genuinely been checked, everywhere."

---

## Anticipated stakeholder questions

- **"If the AI is so central, what happens when it is down?"** Search and checkout never depend on AI. Routing falls back across models, then across provider paths (e.g. Vertex ↔ direct API, Azure ↔ OpenAI direct), then down tiers, and finally to deterministic checks with provider-labelled prices. See Slide 6.
- **"Can a model change the price a traveller pays?"** No. Models never set prices. The adapter re-prices with the provider and PostgreSQL owns the ledger; AI verdicts are advisory, schema-validated, and logged.
- **"Why not just use one model from one provider?"** Cost (premium models on every check), resilience (one outage or deprecation stops verification), and independence (a second model family is a genuine second opinion). The tiered router gets all three without locking us in.
- **"What does 'all known models' mean in practice?"** Every family requested — Manus, ChatGPT/GPT, Gemini, Claude, Meta AI/Llama — reachable through the Manus proxy, direct APIs, Vertex AI, Azure OpenAI, and Azure AI Foundry, resolved from live catalogues. Consumer chat UIs are never used.
- **"How do we control AI spend?"** Per-tier daily budgets with 50/80/100% alerts, a hard cap on the premium tier, per-call output caps, and kill switches per alias and per provider path.
- **"Is traveller data sent to AI providers?"** No personal or payment data. Prompts carry offer facts only, credentials stay server-side in the secrets manager, and Vertex/Azure regions are pinned per environment.
- **"How will we know it works before travellers see it?"** Pilot scoring against provider ground truth, then shadow mode on live traffic, then per-city flagged enablement — §9 of the design spec.

## Release notes (this presentation pack)

- New: this stakeholder script — 12 slides on the multi-model AI price-verification layer, tiered routing (T0–T4), three-level fallback routing, cost/privacy guardrails, and rollout.
- Companion design: [MULTI_MODEL_AI_LAYER.md](MULTI_MODEL_AI_LAYER.md), [model-router.config.json](model-router.config.json), [PROVIDER_ENDPOINTS.md](PROVIDER_ENDPOINTS.md), [price-check schemas](schemas/).
- End-user benefit summary: see the release-notes section in the accompanying pull request and CHANGELOG "Unreleased" entry.
