# AI layer — multi-model price intelligence

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

- [Multi-Model AI Layer](MULTI_MODEL_AI_LAYER.md) — tiers (T0–T4), aliasing, live-catalog resolution, price-check workflow
- [Model router config](model-router.config.json) — aliases, provider paths (Manus proxy, OpenAI, Anthropic, Vertex AI, Azure OpenAI, Azure AI Foundry), guardrails
- [Provider endpoints](PROVIDER_ENDPOINTS.md) — Vertex AI, Azure OpenAI, direct APIs, Manus proxy access per family
- [Price-check schemas](schemas/) — `price-verdict`, `price-check-response`
- [Stakeholder presentation script](AI_PRICE_VERIFICATION_PRESENTATION.md) — 12-slide talk track on the price-verification layer, tiered routing, and three-level fallback routing
- Aggregator adapters (price sources): [AGGREGATOR_ADAPTER_SPEC.md](../integrations/AGGREGATOR_ADAPTER_SPEC.md)
