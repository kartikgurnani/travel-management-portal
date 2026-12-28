# Multi-Model AI Layer — price intelligence across all known models

Copyright (c) 2026 Kartik Gurnani. All rights reserved. Owner: Kartik Gurnani.

> **Status:** Draft for review (PR: `feat/multi-model-ai-layer`)
> **Scope:** One router, many model providers. The layer checks travel prices across Skyscanner, MakeMyTrip, Booking.com and other aggregators, then uses several LLM families to normalise, verify, rank and explain — with cheaper models doing the bulk work and premium models judging disagreements.
> **Companions:** [Model router config](model-router.config.json) · [Provider endpoints](PROVIDER_ENDPOINTS.md) · [Price-check schemas](schemas/) · [Aggregator spec](../integrations/AGGREGATOR_ADAPTER_SPEC.md) · [Architecture](../ARCHITECTURE.md) · [Databases](../DATABASES.md) · [Security](../SECURITY_ARCHITECTURE.md)

---

## 0. What "all known models" means here — honestly

The user asked for Manus AI, Gemini, Claude, ChatGPT, Meta AI, Vertex AI and Azure OpenAI. Each reaches this system through a **different access path**, and the router makes those paths interchangeable:

| Family requested | How it is accessed in this design | Path type |
|---|---|---|
| **Manus AI** | Manus built-in LLM proxy (`OPENAI_API_BASE/models`, OpenAI-compatible Chat Completions). The live catalog is the source of truth for IDs, pricing and capabilities — never hardcode from memory. | Proxy (OpenAI-compatible) |
| **ChatGPT / OpenAI (GPT-*)** | (a) Same Manus proxy for OpenAI-family models available there, and (b) direct OpenAI API with the owner's key for models/deployments outside the proxy catalog. | Proxy + Direct API |
| **Gemini (Google)** | (a) Manus proxy Google-family models, and (b) **Vertex AI endpoint** (Gemini platform / Model Garden) with GCP credentials. | Proxy + Vertex AI |
| **Claude (Anthropic)** | (a) Manus proxy when a Claude model is listed in the live catalog, (b) direct Anthropic API, and (c) **Vertex AI Model Garden** (Claude models served via Vertex) and/or Azure AI Foundry model catalog where deployed. | Proxy + Direct API + Vertex/Azure |
| **Meta AI (Llama)** | **Vertex AI Model Garden** (Llama) and/or **Azure AI Foundry** (Meta-Llama deployments); direct Meta API only where generally available. Consumer "Meta AI" chat surfaces are **not** an API and are never scraped. | Vertex AI + Azure AI Foundry |
| **Vertex AI endpoint** | GCP project/region endpoint (`{region}-aiplatform.googleapis.com`) serving Gemini first-party models **and** partner models (Claude, Llama, Mistral) from Model Garden under one IAM/billing boundary. | Cloud endpoint |
| **Azure OpenAI endpoint** | Azure OpenAI resource (`https://{resource}.openai.azure.com/openai/deployments/{deployment}/chat/completions?api-version=...`) with `api-key` or Entra ID auth; GPT deployments plus Foundry-hosted open models. | Cloud endpoint |

**Non-negotiable rules**

1. Model IDs are resolved from the **live catalog** of the path being called (Manus proxy `/models`, Vertex Model Garden, Azure deployment list). IDs in this repo are *aliases* (`price.verify.premium`) mapped to live IDs at deploy time — see §4.
2. Deprecated/shutdown models are excluded from routing (e.g. Manus catalog entries marked deprecated with a shutdown date). The router drops them automatically from the live catalog.
3. No consumer chat UI (ChatGPT web, Meta AI app, Claude web) is ever automated or scraped. Only official APIs/proxies/cloud endpoints.
4. Every call is server-side, credentialed from the secrets manager, and logged with cost metadata (never with secrets or traveller PII beyond the task minimum).

## 1. Role of AI in price checking (and its limits)

**LLMs never invent prices.** Prices come only from aggregator adapters (Skyscanner, MakeMyTrip, Booking.com, cab partners — see AGGREGATOR_ADAPTER_SPEC). The AI layer sits *around* those structured results:

| Job | What the model does | What it must never do |
|---|---|---|
| Offer normalisation assist | Extract/normalise messy provider text (fare rules, board basis, cancellation prose) into canonical fields | Create or alter a price |
| Duplicate & anomaly detection | Flag near-duplicate offers, currency mismatches, implausible price jumps, stale cache | Suppress a cheaper legitimate offer silently |
| Cross-provider verification | Compare the same route/property/date across providers; explain differences (fees, refundability, baggage) | Declare a "guaranteed lowest price" without adapter re-price |
| Ranking & explanation | Rank by traveller preferences; generate the plain-language "why this fare" summary | Override the deterministic ranking rules without logging why |
| Semantic city search | Turn "beach city near Goa under ₹15k" into structured filters + vector query | Return invented inventory |
| Support copilot (RAG) | Answer from help content + booking state via Qdrant retrieval | Access another traveller's booking |

Final price integrity stays mechanical: `reprice(offerToken)` in the adapter, ledger in PostgreSQL. AI output is advisory and always carries `modelId`, `confidence` and `checkedAt`.

## 2. Architecture

```
Traveller ─▶ API Gateway ─▶ Price Intelligence module ─┬─▶ Aggregator adapters (Skyscanner/MMT/Booking.com)
                                                        │        │ raw payloads → MongoDB
                                                        │        └ canonical offers → MySQL/Elasticsearch
                                                        ├─▶ AI Router ─┬─▶ Manus proxy (OpenAI-compatible)
                                                        │              ├─▶ OpenAI direct API
                                                        │              ├─▶ Anthropic direct API
                                                        │              ├─▶ Vertex AI endpoint (Gemini/Claude/Llama via Model Garden)
                                                        │              └─▶ Azure OpenAI endpoint (GPT deployments) + Azure AI Foundry (Llama etc.)
                                                        └─▶ Qdrant (embeddings / RAG) · Redis (cache, queues, budgets)
Workers: nightly cross-provider price sweeps, anomaly re-checks, embedding refresh — all through the same router.
```

- New backend module: `price-intelligence` (inside the NestJS monolith Phase 1–2; extractable Phase 3 per SCALABILITY.md).
- The router is the *only* component allowed to hold LLM credentials. Feature code calls logical aliases (§4), never provider SDKs directly.
- All model calls are async-capable: synchronous for ranking/explanation on a results page, queued (Redis → Kafka Phase 3) for sweeps.

## 3. Multi-layer model access (tiers)

Cost-aware layering — cheap models do volume, premium models judge. This mirrors the proven pattern: low-cost model first, programmatic quality gate, failures escalated.

| Tier | Alias | Job examples | Model preference (resolved live) |
|---|---|---|---|
| **T0 — Deterministic** | `price.check.rules` | Currency/amount validation, duplicate keys, TTL/staleness, breaker state | No LLM. Pure code + JSON Schema validation. |
| **T1 — Fast/cheap** | `price.extract.fast` | Fare-rule text → structured fields; duplicate clustering; language detect/translate | Lowest cost-per-task model passing capability filters (e.g. Manus-proxy nano/mini-class or Gemini Flash-class via Vertex), tools + JSON-schema capable |
| **T2 — Balanced** | `price.verify.standard` | Cross-provider comparison, anomaly explanation, ranking rationale | Mid-tier models (e.g. GPT-5-class / Gemini Pro-class / Claude Sonnet-class via any path) |
| **T3 — Premium judge** | `price.verify.premium` | Disagreement resolution, high-value booking checks, monthly audit sample | Top-reasoning models (e.g. GPT-6 Sol-class / Claude Opus-class / Gemini Pro-class), explicit reasoning effort |
| **T4 — Embeddings** | `embed.travel` | Property/city/experience vectors for Qdrant | Dedicated embedding models (Vertex text-embedding / Azure embeddings / open models on Foundry) — never a chat model |

Escalation rule: T1 output must pass schema validation + confidence threshold; failures and low-confidence items escalate T1 → T2 → T3 (one item per call, capped). Every escalation is logged with cost. Budgets per tier per day are enforced in Redis; T3 has a hard daily cap.

Family gotchas encoded in the router (learned from the Manus proxy behaviour):

- **OpenAI-family:** `max_completion_tokens` for output caps; reasoning via `reasoning.effort`.
- **Gemini-family (proxy):** `max_tokens`, never `max_completion_tokens` (yields empty content); thinking key per catalog `thinking_param`.
- **Claude-family:** `max_tokens` strictly greater than `thinking.budget_tokens`.
- The router stores these per *live catalog entry*, not per alias, and re-reads them when the catalog changes.

## 4. Model aliasing & live catalog resolution

Feature code uses aliases only:

```jsonc
// docs/ai/model-router.config.json (excerpt — full file in PR)
{
  "aliases": {
    "price.extract.fast":     { "tier": "T1", "requires": ["tools", "json_schema"] },
    "price.verify.standard":  { "tier": "T2", "requires": ["tools", "json_schema"] },
    "price.verify.premium":   { "tier": "T3", "requires": ["tools", "json_schema", "reasoning"] },
    "embed.travel":           { "tier": "T4", "requires": ["embeddings"] }
  }
}
```

At startup (and on catalog refresh), the router resolves each alias against every reachable path:

1. **Manus proxy:** `GET {OPENAI_API_BASE}/models` → filter out deprecated/shutdown entries → capability + cost ranking.
2. **Vertex AI:** Model Garden inventory for the configured project/region (Gemini, Claude, Llama, Mistral availability).
3. **Azure OpenAI / AI Foundry:** deployment list for the configured resource (GPT deployments; Llama etc. via Foundry).
4. **Direct APIs:** configured model allow-lists for OpenAI/Anthropic keys.

Resolution writes an effective routing table to Redis + a versioned snapshot in PostgreSQL (`ai_model_routes`), so audits can answer "which exact model checked this price on date X?".

**Manus live catalog snapshot (Dec 2026, for reviewer context — router must not hardcode this):** 10 models listed — OpenAI family (`gpt-6-luna`, `gpt-6-sol`, `gpt-6.1-sol`, `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5.5`) and Google family (`gemini-3.8-flash`, `gemini-3-flash-preview`, `gemini-3.1-pro-preview`), all tool- and JSON-schema-capable on the proxy; several GPT-5 entries carry OpenAI deprecation/shutdown notices and are therefore excluded from new routing until superseded. Claude and Llama families were **not** in that Manus snapshot, which is exactly why the Vertex/Azure/direct paths exist in this design.

## 5. Price-check workflow (cross-provider)

```mermaid
sequenceDiagram
  participant U as Traveller
  participant S as Search / Price Intel module
  participant ES as Elasticsearch (indexed offers)
  participant AD as Aggregator adapters
  participant R as AI Router (T1→T2→T3)
  participant QD as Qdrant
  U->>S: search city route/dates (city-first)
  S->>ES: indexed offers
  S->>AD: live fan-out (Skyscanner, MMT, Booking.com, cabs)
  AD-->>S: canonical offers (raw archived in MongoDB)
  S->>R: T1 extract/normalise + dedupe (schema-gated)
  R-->>S: structured offers + flags (confidence per offer)
  S->>R: T2 verify disagreements + anomalies only
  R-->>S: verdicts with reasons
  alt high-value or still disputed
    S->>R: T3 premium judge (capped budget)
    R-->>S: final advisory verdict
  end
  S->>QD: embed new/changed properties & city content (T4)
  S-->>U: ranked offers, priceKind labels, "why" explanations, deep links/re-price
```

Nightly worker: re-sweep top city routes across all providers, run T0→T1, escalate anomalies to T2/T3, write `price_checks` rows (PostgreSQL) and update ES documents with `lastCheckedAt` + `aiVerdict`. Travellers see "price checked {time} across {n} providers" only when a check actually ran.

## 6. Portal API additions

| Method & path | Purpose |
|---|---|
| `GET /api/v1/prices/check?cityId=&route=&dates=` | Cross-provider check status + verdicts for a search (cached, then live) |
| `POST /api/v1/prices/verify` `{offerTokens[]}` | On-demand T1→T3 verification before checkout (idempotent) |
| `GET /api/v1/ai/models` | Public-safe list of *families* in use (no keys, no internal costs) for transparency page |
| `POST /api/v1/search/semantic` `{query, cityId?}` | Natural-language city/offer search → structured filters + Qdrant hits |

Responses carry `{checkedAt, providersChecked[], verdicts[{offerToken, status: OK\|SUSPECT\|STALE\|DUPLICATE, confidence, modelAlias, explanation}]}` per `schemas/price-verdict.schema.json`. AI verdicts never change the charged price — only adapter re-price does.

## 7. Data & storage

| Store | AI-layer content |
|---|---|
| PostgreSQL | `price_checks`, `ai_model_routes` (versioned), `ai_invocations` (alias, live model id, path, tokens, cost, latency, verdict) |
| MongoDB | Raw model prompts/responses for sampled audits (PII-redacted), provider payloads (existing) |
| Elasticsearch | Offer documents + `lastCheckedAt`, `aiVerdict`, `confidence` |
| Qdrant | `travel-embeddings` collection (T4), versioned by embedding model |
| Redis | Routing cache, per-tier budgets/rate limits, job queues |

## 8. Security, cost & compliance

- Credentials: Manus proxy (platform-injected), OpenAI/Anthropic keys, GCP service-account (Vertex), Azure `api-key`/Entra ID — all from the secrets manager/KMS, scoped per path, rotatable without redeploy. Managed cross-cloud via the Multi-Cloud Manager repo (MULTI_CLOUD.md).
- Data minimisation: prompts contain offer facts (prices, routes, policies), never traveller PII, payment data or credentials. Booking-specific RAG requires ownership checks first.
- Cost guardrails: per-tier daily budgets, per-call output caps, batch-size limits, T3 hard cap; kill-switch per alias and per provider path; alerts at 50/80/100% budget.
- Residency: Vertex/Azure regions pinned per environment (staging vs production); no prompt leaves the configured region set.
- Transparency: traveller UI labels AI explanations as such and always shows the provider price source + `priceKind`.

## 9. Testing & rollout

1. **Pilot:** 50 real searches per alias; compare T1/T2/T3 verdicts against adapter ground truth; measure cost per check.
2. **Shadow mode:** router runs on live traffic without affecting ranking; verdicts logged only.
3. **Flagged enablement:** per-city/per-provider flags; kill switches tested.
4. **Ongoing:** weekly catalog refresh diff (new/deprecated models), monthly T3 audit sample, budget reviews.

## 10. Open questions for reviewers

1. Which Vertex region(s) and Azure region(s) should be primary for production, given data-residency and price-check latency?
2. Should Claude be sourced primarily via Vertex Model Garden, direct Anthropic API, or both (failover)?
3. What T3 daily budget cap and per-booking value threshold should trigger premium judging?
4. Do we publish the transparency page (`/api/v1/ai/models`) at launch or Phase 3?

## 11. References

- Manus built-in LLM catalog (live): `GET {OPENAI_API_BASE}/models` — IDs, pricing, capabilities; this repo resolves aliases against it at runtime.
- Vertex AI Model Garden (Gemini platform): https://cloud.google.com/model-garden
- Azure OpenAI Service: https://learn.microsoft.com/en-us/azure/ai-services/openai/
- Aggregator bindings: [AGGREGATOR_ADAPTER_SPEC.md](../integrations/AGGREGATOR_ADAPTER_SPEC.md)
