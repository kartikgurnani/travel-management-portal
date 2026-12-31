# DRAFT — not published

## Release draft — version TBD · date TBD

**Owner:** Kartik Gurnani · **Codename/theme:** Search, AI, and repository knowledge

**Release status:** Draft only. No version has been selected; no tag or GitHub release exists. This document does not announce a live search or AI feature.

### Highlights
- Adds a detailed request form for proposals involving Google or other search providers, AI answers grounded in sources, and repository search or reading.
- Adds project documentation for source citations, provider limits, privacy boundaries, and read-only repository retrieval.
- Records planned Phase 3 work for licensed public-web lookup and permission-aware repository Q&A.

### City-wise booking
- No city catalogue, travel inventory, booking, or itinerary behavior changes are included.

### Provider integrations
- No live Google Search, Bing Search, or other web-search provider adapter was added.
- Google’s Custom Search JSON API is closed to new customers, with an existing-customer transition deadline of 2027-01-01. Microsoft retired the legacy Bing Search APIs on 2025-08-11.
- The documentation discusses configured-site search and Microsoft Foundry Bing grounding as possible provider paths, subject to API availability, provider terms, privacy review, and data-boundary requirements. Neither path is connected to the application.
- Provider status was checked on 2026-12-31. See the [provider status page](../wiki/Search-Provider-Status.md) for official source links.

### What's new (details)
- **Structured request form:** Collects the use case, source types, provider documentation, repository/ref/path scope, citation and freshness needs, privacy constraints, provider terms, and acceptance criteria. It warns contributors not to post credentials or personal travel data in public issues.
- **Repository-hosted Wiki section:** Covers search-provider status, grounded search design, and repository knowledge. The retrieval proposal calls for read-only access, explicit repository authorization, commit-pinned snapshots, permission-aware filtering, and file/line citations.
- **Roadmap:** Adds staged Phase 3 milestones for licensed web lookup and repository-grounded answers. These are plans, not runtime capabilities.

### Bug fixes
- No release-level bug-fix claims are made in this draft.

### Security
- No runtime access, credentials, or data handling changed. The documentation requires approved providers, least-privilege read-only repository access, citation traceability, and review of data retention and residency before future AI integrations.

### Database & infrastructure changes
- None. No search index, vector collection, database schema, or infrastructure service was added or changed.

### Breaking changes
- None. No application API or data contract changed.

### Upgrade / migration steps
1. No software upgrade or data migration is required. Review the [search and AI Wiki section](../wiki/Home.md) and the [updated roadmap](../ROADMAP.md).

### Rollback plan
- No runtime or database rollback is needed. Revert the documentation changes if the proposed roadmap or guidance is superseded.

### Known issues
- Google/search-engine lookup, AI-grounded web answers, repository indexing, and repository Q&A are not implemented or connected.
- The Wiki content is maintained in `docs/wiki/`. The separate GitHub Wiki has not been initialized.
- Version and publication date remain unset until an actual release is planned.

### Community feedback incorporated
- No feedback is attributed to this draft.

### Contributors
- Kartik Gurnani

---
*Full automated notes:* Not available; no GitHub release has been created.
