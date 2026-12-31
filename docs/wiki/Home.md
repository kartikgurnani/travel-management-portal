# Search, AI, and repository knowledge

This Wiki section documents a proposed way to search approved public-web sources, answer questions with citations, and read this repository or other explicitly authorized repositories. It is design documentation, not a claim that those runtime features are available.

## Pages

- [Search and AI knowledge](https://github.com/kartikgurnani/travel-management-portal/wiki/Search-and-AI-Knowledge) — retrieval flow, grounded answers, citations, and delivery stages. [Repository copy](Search-and-AI-Knowledge.md).
- [Repository knowledge](https://github.com/kartikgurnani/travel-management-portal/wiki/Repository-Knowledge) — read-only access, indexing, permission checks, and file-level citations. [Repository copy](Repository-Knowledge.md).
- [Search provider status](https://github.com/kartikgurnani/travel-management-portal/wiki/Search-Provider-Status) — current Google and Microsoft options, lifecycle limits, and non-scraping rules. [Repository copy](Search-Provider-Status.md).

## Implementation status

The repository contains architecture and roadmap proposals for semantic city search and a support-assistant RAG flow. The current app is a preview with sample data. It does not have a connected public-web search adapter, repository indexer, repository question-answering endpoint, or search-grounded AI answer service. The existing AI layer is a design proposal; see [the multi-model AI layer](https://github.com/kartikgurnani/travel-management-portal/blob/main/docs/ai/MULTI_MODEL_AI_LAYER.md).

| Capability | Current status |
|---|---|
| Search across travel suppliers | Provider adapter plan; no live supplier connection in the preview |
| Google place data and handoff links | Documented integration direction; no live connector asserted here |
| Public-web search | No search-engine adapter connected |
| AI answers grounded in web sources | Planned; no web-grounding endpoint connected |
| AI answers grounded in repository files | Proposed here; no repository index or Q&A endpoint connected |
| Elasticsearch and Qdrant | Planned architecture components; not proof of a deployed retrieval service |

## Project rules

Use official APIs or licensed partner services. Do not scrape search engines or travel sites against their terms. Show citations from the retrieval provider or repository snapshot; never invent a source link. Repository access must be explicitly authorized and read-only. Do not put credentials, traveller data, or confidential material in public issues.

For a new proposal, use the [Search, AI, or repository-knowledge request form](https://github.com/kartikgurnani/travel-management-portal/issues/new?template=search_ai_repo_knowledge.yml). See also [provider integrations](https://github.com/kartikgurnani/travel-management-portal/blob/main/docs/INTEGRATIONS.md), [roadmap](https://github.com/kartikgurnani/travel-management-portal/blob/main/docs/ROADMAP.md), and [security architecture](https://github.com/kartikgurnani/travel-management-portal/blob/main/docs/SECURITY_ARCHITECTURE.md).

Provider lifecycle details were checked on 2026-12-31. See [Search provider status](Search-Provider-Status.md) for official sources and the date-sensitive notes.
