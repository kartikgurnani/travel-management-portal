# Changelog

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

Format follows Keep a Changelog. Releases use docs/releases/TEMPLATE.md.

## Unreleased

### Added
- Multi-model AI layer for cross-provider price checking: Manus AI, Gemini, Claude, ChatGPT/GPT, Meta AI (Llama) via Vertex AI and Azure OpenAI endpoints, tiered alias routing (T1–T4), live-catalog resolution, price-verdict schemas (`docs/ai/`).

### Added
- Aggregator adapter specification for Skyscanner, MakeMyTrip and Booking.com: canonical contract, OpenAPI sketch, sequence flows and JSON Schemas (`docs/integrations/`). See PR `feat/aggregator-adapter-spec`.

### Added
- Repository scaffold: architecture, roadmap, multi-database strategy, provider integration plan, city-wise booking model.
- GitHub templates: detailed PR template, issue forms (bug, feature, booking, integration, suggestion, feedback), release-note categories.
- Local data layer via docker-compose (PostgreSQL, MySQL, MongoDB, Elasticsearch, Redis, Qdrant, MinIO).
