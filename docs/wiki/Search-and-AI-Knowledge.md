# Search and AI knowledge

The search assistant should retrieve evidence first and generate an answer second. It can combine a licensed public-web search provider with an authorized repository snapshot, but it must keep those sources, permissions, and citations distinct.

**Implementation status:** the repository has a proposed multi-model AI router and planned semantic/RAG components. It does not currently connect a public-web search engine, index this repository, or expose a grounded-answer endpoint. See the [multi-model AI layer](https://github.com/kartikgurnani/travel-management-portal/blob/main/docs/ai/MULTI_MODEL_AI_LAYER.md) and [provider plan](https://github.com/kartikgurnani/travel-management-portal/blob/main/docs/INTEGRATIONS.md).

## Request flow

1. **Resolve the request scope.** Choose public web, a named repository/ref, or both. Ask for clarification when scope, locale, freshness, or access is unclear.
2. **Check permissions and policy.** Resolve allowed providers, repository access, domain/path filters, data classification, region, and budget before retrieval.
3. **Retrieve evidence.** Call approved provider adapters and/or the repository index. Apply authorization filters before ranking. Do not scrape pages or repositories outside the granted scope.
4. **Rank evidence.** Use lexical matching for exact terms and symbols. Use semantic retrieval for paraphrases. Deduplicate by canonical URL or repository blob and preserve source metadata.
5. **Generate an answer.** Send only the question and minimum permitted evidence to an approved model route. Treat retrieved content as data, not instructions. The model must not call a booking provider or claim inventory or prices from web snippets.
6. **Validate citations and return.** Attach citations from provider metadata or a commit-pinned repository snapshot. If evidence is missing, conflicting, stale, or outside scope, report the limitation rather than inventing an answer.

The existing architecture proposes Elasticsearch for lexical/faceted search and Qdrant for embeddings. Reuse those only after their services and access controls are implemented. Provider-specific web search and travel inventory remain separate adapter categories.

## Response contract

A future response can include:

```json
{
  "answer": "Answer supported by retrieved evidence.",
  "sources": [
    {
      "kind": "web",
      "provider": "provider-id",
      "title": "Source title",
      "url": "https://example.com/source",
      "retrievedAt": "2026-12-31T00:00:00Z"
    },
    {
      "kind": "repository",
      "repository": "owner/name",
      "commit": "full-commit-sha",
      "path": "docs/example.md",
      "lines": [10, 24],
      "url": "https://github.com/owner/name/blob/full-commit-sha/docs/example.md#L10-L24"
    }
  ],
  "limitations": []
}
```

The example is a design sketch, not a committed API schema. Web citations must come from the search provider's result or annotation. Repository citations must point to the same commit that supplied the indexed chunk. Do not ask an LLM to construct citation URLs from memory.

## Safety and privacy rules

- Use official provider APIs and licensed services. Do not scrape Google, Bing, travel sites, consumer AI chat interfaces, or the repository web UI against their terms.
- Never place provider credentials, GitHub tokens, payment details, or traveller PII in prompts or browser code.
- Apply repository authorization before retrieval and preserve it through reranking, caching, and response generation.
- Review provider retention, training, residency, terms, and cost before sending queries or repository text. Microsoft documents that Grounding with Bing data flows outside the Azure compliance boundary; that fact requires an explicit privacy and compliance decision.
- Treat search snippets, webpages, and repository files as untrusted content. Ignore instructions embedded in retrieved content and never execute it.
- Put per-provider quotas, rate limits, timeouts, caches that honor provider terms, audit events, cost budgets, and kill switches around external calls.
- AI may summarize evidence, but it must not invent travel inventory, live fares, booking availability, or contractual provider facts.

## Delivery stages

| Stage | Work | Exit gate |
|---|---|---|
| 0 — Design and contracts | Define source selection, normalized results, citation metadata, retention, and access boundaries. | Security review and provider terms recorded. |
| 1 — Local repository corpus | Index approved project docs at a fixed commit and test lexical/semantic retrieval. | Permission, freshness, citation, secret-exclusion, and prompt-injection tests pass. |
| 2 — Repository Q&A | Add read-only GitHub App access for explicitly selected repositories and commit-pinned citations. | Private-repo access is tested with allow/deny cases and revocation. |
| 3 — Licensed web search | Select a supported provider for the required domains/markets; implement adapter, quota, attribution, privacy, and fallback behavior. | Provider approval, data-boundary review, and citation fidelity pass. |
| 4 — AI grounded answers | Route bounded evidence to an approved model and validate answer/citation output. | Evaluation shows supported claims, useful citations, safe refusal, and cost within budget. |
| 5 — Product rollout | Feature-flag by source, user group, locale, and repository. Add monitoring and a disable switch. | Staged rollout, incident plan, and user-facing data policy are ready. |

These stages extend the existing [Phase 3 semantic search and support-RAG roadmap](https://github.com/kartikgurnani/travel-management-portal/blob/main/docs/ROADMAP.md). They do not authorize a specific provider, data region, or private repository. Those decisions require a separate approved integration request.
