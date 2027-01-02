# Changelog

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

Format follows Keep a Changelog. Releases use docs/releases/TEMPLATE.md.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:a23dfe4f9d6d2c03ebae680622e8bff3cdb78840638910617b3cfde618ab601b -->

## Unreleased

### Added
- Initial pnpm workspace and Turborepo task graph for the existing web preview.
- Shared strict TypeScript compiler defaults in `@travel-portal/typescript-config`.
- Stakeholder reply template to collect Vertex AI and Azure region/residency decisions, cross-cloud failover preferences, and per-tier AI budget limits before the price-verification pilot (`docs/ai/STAKEHOLDER_CONFIGURATION_FEEDBACK_TEMPLATE.md`).
- Fixture-backed travel deals showcase at `/deals` and a product plan for hotel channel-manager and CRM/marketing integrations. Prices and offers remain illustrative; no live supplier or marketing connection is configured.
- Fixture-backed monthly city-pair flight calendar with selectable dates, carrier filters, and sample fares. No live airline search or booking connection is configured.

### Security
- Published ports for all seven local data services now bind to IPv4 loopback. CI checks the resolved Compose configuration for non-loopback port bindings and host networking.
- CI uses a read-only checkout token and does not persist it. Pull requests labeled `security` appear in the Security category of generated release notes unless excluded by the release configuration.

### Fixed
- Removed an option dropped in MySQL 8.4 so the local database can start with its default authentication settings.

Local upgrade instructions and compatibility details are in [Deployment](docs/DEPLOYMENT.md#local-data-layer-upgrade).

<!-- /coderabbit-ai-generated:v1 -->

### Added
- Search/AI/repository request form and Wiki pages for provider status, grounded answers, read-only repository retrieval, privacy controls, and delivery stages (`.github/ISSUE_TEMPLATE/search_ai_repo_knowledge.yml`, `docs/wiki/`). README and roadmap link the material; the version-neutral [release-note draft](docs/releases/SEARCH_AI_REPOSITORY_KNOWLEDGE_DRAFT.md) records that web search and repository answers are not live services.

### Added
- Multi-model AI layer for cross-provider price checking: Manus AI, Gemini, Claude, ChatGPT/GPT, Meta AI (Llama) via Vertex AI and Azure OpenAI endpoints, tiered alias routing (T1–T4), live-catalog resolution, price-verdict schemas (`docs/ai/`).
- Traveller web preview with offer cards showing provider quote, provider attribution, advisory status, checked-at time, confidence where available, and an explicit unverified fallback state (`apps/web/`). Sample fixtures only; live supplier and AI services are not connected.
- Re-pricing gate demo and policy helpers: retain provider quotes when advisory verification is unavailable, require quote-specific consent for a changed re-price, block unavailable/mismatched/expired quotes, and test these rules. The UI is simulated; live provider, server, booking, and payment enforcement are not connected. See [technical overview](docs/ai/PRICE_VERIFICATION_FALLBACK_AND_REPRICING.md) and [version-neutral release draft](docs/releases/PRICE_VERIFICATION_FALLBACK_AND_REPRICING_DRAFT.md).

### Added
- Aggregator adapter specification for Skyscanner, MakeMyTrip and Booking.com: canonical contract, OpenAPI sketch, sequence flows and JSON Schemas (`docs/integrations/`). See PR `feat/aggregator-adapter-spec`.

### Added
- Repository scaffold: architecture, roadmap, multi-database strategy, provider integration plan, city-wise booking model.
- GitHub templates: detailed PR template, issue forms (bug, feature, booking, integration, suggestion, feedback), release-note categories.
- Local data layer via docker-compose (PostgreSQL, MySQL, MongoDB, Elasticsearch, Redis, Qdrant, MinIO).
