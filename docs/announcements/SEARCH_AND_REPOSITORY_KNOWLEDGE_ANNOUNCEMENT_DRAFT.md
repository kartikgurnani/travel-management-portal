# Building a responsible path to web search and repository knowledge

**Announcement draft for Travel Management Portal V0.10**
**Publication status:** Draft for review. This announcement covers planning and documentation work, not a launch of search or repository-Q&A features.

**Release status:** V0.10 is published as a GitHub Release at tag `V0.10` on December 31, 2026. This post is a draft announcement about the documentation and planning included in that release.

Travel Management Portal V0.10 adds a structured way to propose future search capabilities, repository-hosted guidance, and a roadmap for grounded answers. It does not connect a web-search engine, index a repository, or expose an AI search assistant. Booking, travel inventory, and price behavior are unchanged.

## What is available now

The project now has a detailed GitHub request form for proposals involving web search, answers grounded in sources, and repository reading. It asks contributors to define the use case, source types, repository and path scope, citation and freshness expectations, provider terms, and privacy limits. The form also warns contributors not to post credentials or personal travel information in public issues.

The repository's `docs/wiki/` section explains provider status, grounded-search design, and repository knowledge. These are repository-hosted pages; the separate GitHub Wiki has not been initialized. The roadmap records licensed public-web lookup and permission-aware repository Q&A as Phase 3 work. The phases are dependency-based, not calendar commitments.

The [published V0.10 GitHub Release](https://github.com/kartikgurnani/travel-management-portal/releases/tag/V0.10) contains the release scope. It was published on December 31, 2026. The [roadmap](../ROADMAP.md) and [search and AI design](../wiki/Search-and-AI-Knowledge.md) describe the proposed next steps.

## What is not launching

There is no live Google Search, Bing Search, or other web-search adapter in the application. AI-grounded web answers, repository indexing, and repository Q&A are also not implemented or connected. No search index, vector collection, database schema, application API, or infrastructure service was added for these plans.

This work does not change city coverage, travel inventory, live fares, repricing, booking availability, or payment flows. Web pages and AI summaries are not a source of bookable travel offers. Those remain the responsibility of separate, approved travel-provider integrations.

## Provider availability shapes the design

A future search assistant must use an enabled, permitted provider and preserve citations returned by that provider. The project is not selecting or connecting a provider in this release.

Google's [Custom Search JSON API documentation](https://developers.google.com/custom-search/v1/overview) says the API is closed to new customers and lists January 1, 2027 as the transition and discontinuation date for existing customers. Google describes [Vertex AI Search](https://cloud.google.com/use-cases/site-search) for configured website or domain search. It is not an unrestricted general-web-search API.

Microsoft retired the legacy [Bing Search APIs](https://learn.microsoft.com/en-us/lifecycle/announcements/bing-search-api-retirement) on August 11, 2025. Microsoft documents [Grounding with Bing Search in Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/bing-tools) as a separate managed path. The current documentation says data sent to Bing grounding tools flows outside the Azure compliance boundary. Bing Custom Search is documented as a preview. Any future use therefore needs a current provider, legal, security, privacy, regional, and cost review.

## How repository reading is planned to work

Repository questions should use only repositories that a user or owner has explicitly authorized. Private-repository access is planned to use read-only permissions limited to selected repositories. The retrieval design filters repository, ref, and path permissions before content reaches ranking or an answer model.

Each answer should identify the repository and exact commit it searched. Material claims should link to the file and line range from that commit. If the selected snapshot does not support an answer, the assistant should say so instead of inventing a file, citation, or explanation.

Repository content is treated as untrusted data. Planned safeguards include excluding secrets and generated files, avoiding execution of repository code, and preventing instructions embedded in a README, source comment, or test fixture from changing system rules. Provider retention, training, region, and contractual terms must be reviewed before repository content is sent to an external embedding or model service.

## How to shape the next phase

Community members can use the [GitHub issue form](https://github.com/kartikgurnani/travel-management-portal/issues/new/choose) to describe a use case and the sources it needs. Useful proposals name the supported domains or repositories, required freshness, citation expectations, and any privacy or compliance limits. Do not include API keys, access tokens, booking details, payment data, or traveller personal information in an issue.

The next steps depend on provider availability, approved data boundaries, and passing permission, citation, security, quality, cost, and reliability tests. The roadmap does not set a launch date for these capabilities. The current [provider status page](../wiki/Search-Provider-Status.md) and [repository knowledge design](../wiki/Repository-Knowledge.md) record the implementation constraints.

---

## Maintainer note — remove before publication

The published release body contains stale draft statements. The verified GitHub Release is `V0.10`, tagged `V0.10`, and was published on December 31, 2026. Before publication, update the release body to remove claims that no version was selected, no tag or release exists, the publication date is unset, or no GitHub Release has been created. This PR updates the announcement draft only; it does not edit the published release or the user's separate working-tree release-note draft.
