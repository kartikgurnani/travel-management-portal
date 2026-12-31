# Search provider status

**Status checked:** 2026-12-31. Search products and terms change; verify the linked provider documentation before implementation or launch.

## Current options

| Provider surface | Current documented position | Fit for this project |
|---|---|---|
| Google Custom Search JSON API | Closed to new customers. Google says existing customers have until 2027-01-01 to transition and the API is discontinued on that date. | Do not use for a new integration. Existing customers should treat it only as a short migration bridge. |
| Google Vertex AI Search site search | Searches a configured website or domain set and can provide generated answers grounded in that content. Google describes a separate process for full-web search rather than presenting this as an unrestricted Google Search API. | Consider for approved site/domain search, not as a general public-web search API. |
| Google Places API | Place information is a separate Google product and is already listed in the project integration plan. | Consider for city and place content, subject to Google Maps Platform terms, attribution, and quota requirements. It is not a substitute for general web search. |
| Bing Search APIs (legacy) | Microsoft retired the Bing Search APIs on 2025-08-11. | Do not design a new direct integration against the retired API. |
| Grounding with Bing Search in Microsoft Foundry agents | Current Microsoft documentation describes agent grounding with real-time public-web data. It uses Web IQ for prompt agents in supported public-cloud regions. | A candidate managed grounding path, subject to model/API support, regional availability, terms, cost, and privacy review. Preserve provider citation annotations. |
| Grounding with Bing Custom Search | Microsoft documents a domain-restricted grounding tool as preview; it uses a Bing Custom Search configuration. | Candidate for approved, public and Bing-indexed domains. Verify preview status and contractual/data-boundary terms before use. |
| Bing Maps | Maps, geocoding, and routing are distinct from Bing Search. | Keep under the maps/routing provider adapter described in [INTEGRATIONS.md](https://github.com/kartikgurnani/travel-management-portal/blob/main/docs/INTEGRATIONS.md). |

The Microsoft Grounding with Bing documentation says data sent to its Bing grounding tools flows outside the Azure compliance boundary. The terms and protections differ by tool. Privacy, residency, and contractual review must happen before sending user queries or repository content to either tool. The regular Bing grounding tool is intended for real-time web information; use the Custom Search tool when the use case requires a configured domain set.

Google's current Custom Search JSON API page recommends Vertex AI Search for searching up to 50 domains and asks customers with a full-web-search requirement to contact Google. Do not assume that a generally available Google full-web-search API exists for this project.

## Adapter boundary

Treat web search as a provider capability, separate from travel inventory and booking. An adapter should:

1. Call an official, enabled API or contracted service. Never scrape a consumer search page or a travel site against its terms.
2. Apply locale, safe-search, freshness, domain, and result-count options only when the provider supports them.
3. Normalize results without discarding provider attribution, canonical URL, retrieval time, provider reference, and any caching or display restrictions.
4. Preserve source URLs and citation metadata returned by the provider. Do not ask a model to fabricate or rewrite citations.
5. Enforce provider quotas, timeouts, rate limits, cost budgets, and a kill switch.
6. Keep search credentials server-side in the secret manager. Never expose them in browser code, logs, prompts, or issues.

A general normalized result can carry `provider`, `title`, `url`, `snippet`, `retrievedAt`, `publishedAt` when supplied, `locale`, `attribution`, and `policyMetadata`. Optional fields must remain optional because providers expose different data.

## Citation and freshness rules

Display each answer's source links from the provider response or verified repository snapshot. Preserve original result titles and domains. Record retrieval time and label freshness based on source metadata rather than guessing publication dates. If the provider gives only answer annotations and not raw search results, retain the annotations and use a provider path whose terms permit the intended display.

Web results are evidence for a response, not a guarantee of completeness, accuracy, supplier inventory, fare, or booking availability. Prices and bookable inventory remain the responsibility of official travel-provider adapters and their re-price flow.

## Official sources

- [Google Custom Search JSON API overview](https://developers.google.com/custom-search/v1/overview) — closure to new customers and 2027-01-01 transition/discontinuation date.
- [Google Vertex AI Search site search](https://cloud.google.com/use-cases/site-search) — configured website search and answers grounded in site data.
- [Microsoft Bing Search APIs retirement notice](https://learn.microsoft.com/en-us/lifecycle/announcements/bing-search-api-retirement) — retirement date and suggested migration direction.
- [Grounding agents with Bing Search tools](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/bing-tools) — current grounding tools, citations, supported scope, preview notes, and data-boundary caveats.
- [GitHub Wiki home](https://github.com/kartikgurnani/travel-management-portal/wiki) — project Wiki entry point.
