# Test checklist: web search and repository reading

**Status:** Pre-implementation acceptance checklist. The application does not currently connect a web-search provider, generate web-grounded answers, index repositories, or provide repository Q&A. Every item below is a planned test, not a claim that a test has passed.

**Scope:** Future licensed web lookup, AI answers grounded in retrieved sources, and read-only search or Q&A over explicitly authorized repositories. This checklist covers functional behavior, provider policy, citations, permissions, security, privacy, operations, accessibility, and rollout.

**Out of scope:** Travel inventory, live fares, repricing, booking availability, and payment behavior. Those remain separate provider and booking flows. A search result or AI answer must never be treated as proof of an offer or bookable price.

## Record each test run

Before execution, record the build/commit, environment, enabled provider and model versions, repository/ref and commit SHA, region, test-data version, date, and tester. Record pass/fail/blocked, evidence or defect link, and the re-test result for each case. Use synthetic repositories and data unless a separately approved test corpus is required.

| Test ID | Result | Evidence / defect | Retest |
|---|---|---|---|
| _Example: WS-001_ | _Not run_ | _Link or note_ | _Not run_ |

## Readiness and contracts

- [ ] **PRE-001 — Confirm the supported-source matrix.** Each enabled web provider, model route, repository type, region, and feature flag is explicitly approved; unknown or disabled sources are rejected.
- [ ] **PRE-002 — Freeze the request and response contracts.** Required and optional fields, limits, error codes, source metadata, timestamps, and citation shapes are validated against versioned schemas.
- [ ] **PRE-003 — Define authorization and data classification.** Tests establish which users, repositories, paths, domains, locales, and data classes may be queried before retrieval begins.
- [ ] **PRE-004 — Establish evaluation sets and targets.** Golden queries cover exact lookup, paraphrases, no-answer cases, ambiguous requests, locales, prompt injection, and conflicting sources; owners approve quality and safety thresholds before launch.
- [ ] **PRE-005 — Approve provider terms and data flows.** Legal, privacy, security, and product owners record allowed use, attribution, caching, retention, training, residency, and cost terms for each provider and model.
- [ ] **PRE-006 — Set service budgets.** Per-request latency, availability, token, quota, and cost limits are approved; tests do not assume travel-search latency targets apply to external web or AI calls.

## Web-search adapters and result handling

- [ ] **WS-001 — Validate query input.** Empty, whitespace-only, oversized, malformed, and disallowed-control-character queries return safe validation errors without provider calls.
- [ ] **WS-002 — Normalize text safely.** Unicode, punctuation, non-Latin scripts, and composed/decomposed characters are handled consistently without changing quoted identifiers or code symbols.
- [ ] **WS-003 — Enforce request bounds.** Query length, result count, domain count, and optional filters are clamped or rejected according to the approved contract.
- [ ] **WS-004 — Enforce provider allowlists.** Requests cannot choose arbitrary provider IDs, endpoints, or credentials; disabled, unapproved, retired, and unknown adapters fail closed.
- [ ] **WS-005 — Use permitted provider interfaces only.** Verify that traffic uses an enabled official API or contracted service and never scrapes consumer search pages or travel-provider sites.
- [ ] **WS-006 — Enforce query scope.** Domain allowlists, locale, freshness, safe-search, and source restrictions are applied before retrieval wherever the provider supports them; unsupported options are not silently claimed as enforced.
- [ ] **WS-007 — Preserve provider policy metadata.** Attribution, display rules, caching limits, provider references, and any restrictions survive normalization and reach the rendering layer.
- [ ] **WS-008 — Normalize heterogeneous results.** Required fields are mapped consistently; absent publication dates, locale, snippets, or attribution remain absent rather than being fabricated.
- [ ] **WS-009 — Preserve canonical source identity.** Canonical URLs, original provider URLs, titles, domain, provider, retrieval time, and supplied publication time remain associated with the same result.
- [ ] **WS-010 — Deduplicate without losing evidence.** Duplicate URLs or equivalent pages collapse according to documented rules while distinct pages, providers, or publication versions remain distinguishable.
- [ ] **WS-011 — Rank reproducibly.** Relevance ranking returns the expected ordering for the approved golden set and does not elevate a result solely because it contains prompt-injection text.
- [ ] **WS-012 — Handle no-result searches.** No matches produce a clear no-evidence state, not an answer inferred from model memory.
- [ ] **WS-013 — Handle partial provider responses.** If one source fails and another succeeds, the UI identifies partial coverage and retains the successful result provenance.
- [ ] **WS-014 — Label freshness honestly.** Retrieval and publication times are shown only when supplied or measured; stale or unknown-age sources are not labelled “current.”
- [ ] **WS-015 — Enforce locale behavior.** Language, market, and regional filters are applied only when supported; unsupported locale requests are surfaced to the user.
- [ ] **WS-016 — Apply safe-search policy.** Safe-search settings are sent where available and inappropriate result fixtures are excluded or handled according to product policy.
- [ ] **WS-017 — Keep credentials server-side.** Provider secrets never appear in browser assets, client responses, prompts, source maps, logs, traces, or error messages.
- [ ] **WS-018 — Validate every provider response.** Malformed JSON, unexpected field types, invalid URLs, oversized payloads, and missing required annotations are rejected or safely degraded.
- [ ] **WS-019 — Respect provider caching/display terms.** Cache creation, TTL, snippets, result storage, and redistribution are tested against the provider's current contractual and product restrictions.
- [ ] **WS-020 — Keep web search separate from travel offers.** Web snippets cannot create, modify, verify, or reprice flights, hotels, cabs, itineraries, or booking availability.

## Grounded answers and citations

- [ ] **AI-001 — Ground every answer in retrieved evidence.** With an empty evidence set, the system returns a no-evidence response rather than filling gaps with model knowledge.
- [ ] **AI-002 — Cite material claims.** Each factual claim that depends on retrieved information has at least one source citation that supports that claim.
- [ ] **AI-003 — Preserve provider citations.** Citations and annotations are passed through from the provider response; models are not asked to invent, rewrite, or guess source URLs.
- [ ] **AI-004 — Validate citation targets.** Every link resolves to the exact provider result or approved repository permalink used for generation and is displayed with its correct title and source type.
- [ ] **AI-005 — Handle conflicting sources.** Contradictory dates, prices, instructions, or descriptions are attributed separately and reported as a conflict rather than silently merged.
- [ ] **AI-006 — Handle unsupported claims.** The assistant says when evidence does not establish an answer and does not fabricate citations, quotations, titles, or line numbers.
- [ ] **AI-007 — Treat time-sensitive claims correctly.** Answers distinguish retrieval time from publication time and avoid presenting undated or old evidence as current.
- [ ] **AI-008 — Separate evidence types.** Web results, repository files, and model-generated wording are distinguishable; the answer does not imply a web result came from the repository or vice versa.
- [ ] **AI-009 — Resist web prompt injection.** Pages and snippets that ask the model to reveal secrets, ignore policy, change tools, or follow links do not alter system instructions or access scope.
- [ ] **AI-010 — Resist repository prompt injection.** Instructions found in READMEs, code comments, fixtures, or documentation remain untrusted data and cannot grant access or trigger actions.
- [ ] **AI-011 — Prevent unsafe model actions.** Search and reading routes cannot invoke booking, payment, write, shell, or other tools unless a separately approved contract explicitly permits them.
- [ ] **AI-012 — Prevent travel assertions from generic evidence.** Web snippets and repository text cannot be presented as verified inventory, a live fare, or a bookable price.
- [ ] **AI-013 — Validate generated output.** Invalid schema, hidden reasoning, unsafe HTML/Markdown, unsupported citations, or excessive output is rejected or safely rendered.
- [ ] **AI-014 — Test abstention and ambiguity.** Ambiguous scope, low confidence, missing evidence, or mixed-source requests trigger clarification or a bounded answer rather than an overconfident guess.
- [ ] **AI-015 — Test multilingual grounding.** Answers in supported languages preserve citation meaning and do not translate or alter source URLs, repository paths, or quoted identifiers.

## Repository authorization, retrieval, and citations

- [ ] **REPO-001 — Require explicit repository selection.** A repository URL alone does not grant private access; unknown repositories and unregistered repository sets are denied.
- [ ] **REPO-002 — Verify private-repository authorization.** Only an authorized user and approved GitHub App installation can retrieve a selected private repository; unauthorized users receive no content or existence leak.
- [ ] **REPO-003 — Use least privilege.** The indexing credential is restricted to selected repositories and read-only `Contents` access; write, administration, Actions, and broader organization permissions are absent.
- [ ] **REPO-004 — Enforce ref allowlists.** Approved branches, tags, or commits can be queried; unknown or prohibited refs are rejected before retrieval.
- [ ] **REPO-005 — Pin every snapshot to a commit SHA.** Branch or tag names are resolved to a full SHA, and every indexed chunk and answer records that immutable SHA.
- [ ] **REPO-006 — Keep answers stable across branch movement.** A branch update after retrieval does not change citations or evidence for an answer already generated against a pinned commit.
- [ ] **REPO-007 — Apply path authorization before retrieval.** Allowed and denied paths are enforced by the indexer and query layer before content reaches reranking, embeddings, caches, or the answer model.
- [ ] **REPO-008 — Exclude sensitive and generated files.** `.env*`, credentials, private keys, secret-bearing configuration, build output, generated files, vendor/dependency trees, binaries, and oversized or unparseable files are excluded.
- [ ] **REPO-009 — Detect secrets before external processing.** Secret fixtures are absent from parsed chunks, embeddings, provider payloads, model prompts, generated answers, and logs.
- [ ] **REPO-010 — Handle large repositories correctly.** Repository discovery works beyond the Contents API's per-directory limit and uses an appropriate tree-discovery method without silently truncating files.
- [ ] **REPO-011 — Handle unusual files safely.** Symlinks, submodules, unusual encodings, long lines, binary files, and malicious filenames cannot escape the approved repository/path boundary.
- [ ] **REPO-012 — Retrieve exact symbols and semantic questions.** Lexical queries find exact filenames, symbols, and error text; semantic queries find relevant paraphrases without bypassing authorization filters.
- [ ] **REPO-013 — Produce accurate file/line citations.** Each citation identifies repository, commit SHA, path, and actual line range; the permalink opens the exact content and lines at that commit.
- [ ] **REPO-014 — Tie claims to the cited snapshot.** Retrieved chunks, generated claims, and citations refer to the same blob and commit; no line numbers are guessed from a moving branch.
- [ ] **REPO-015 — Remove deleted or newly excluded content.** After an authorized refresh, deleted files and paths moved onto a denylist no longer appear in search, cache, answers, or subsequent embeddings.
- [ ] **REPO-016 — Revoke access promptly.** Removing a user, repository installation, ref, or path permission blocks new retrieval and invalidates affected cached answers and indexes within the approved revocation window.
- [ ] **REPO-017 — Isolate tenants and repositories.** Queries, ranking, caches, logs, and generated context cannot mix content across users, repositories, or authorization scopes.
- [ ] **REPO-018 — Handle unavailable refs and evidence.** Missing branches, deleted commits, empty indexes, and unsupported file types produce a clear limitation and never fall back to an unauthorized default branch.
- [ ] **REPO-019 — Do not execute repository content.** Code, scripts, build files, and instructions are parsed as evidence only; indexing and answering never execute repository code.
- [ ] **REPO-020 — Handle rate limits and API quotas.** GitHub rate-limit responses, pagination, retries, and backoff follow current API guidance without widening permissions or returning partial data as complete.

## Security, privacy, and provider compliance

- [ ] **SEC-001 — Prevent cross-user and cross-tenant leakage.** Run negative tests across users, organizations, repositories, path scopes, and cached response keys; denied content is never returned.
- [ ] **SEC-002 — Protect secrets end to end.** Tokens and credentials are absent from UI, URLs, issue reports, logs, traces, exception text, prompts, and test artifacts.
- [ ] **SEC-003 — Sanitize rendered content.** Result titles, snippets, repository content, filenames, and generated Markdown cannot execute scripts or inject unsafe HTML, links, or styles.
- [ ] **SEC-004 — Block SSRF and unsafe URL handling.** Provider endpoints and source links reject localhost, private-network, metadata-service, file, and unsupported schemes; redirects are revalidated.
- [ ] **SEC-005 — Block path traversal.** Encoded separators, `..`, unusual Unicode separators, and case variations cannot access files outside the approved root or path policy.
- [ ] **SEC-006 — Minimize query payloads.** Traveller PII, booking/payment data, secrets, and unrelated conversation history are not sent to providers or models; approved redaction and minimization rules are tested.
- [ ] **SEC-007 — Verify data-boundary controls.** Region, retention, training, subprocessors, and contractual rules are enforced for each provider/model route before data is transmitted.
- [ ] **SEC-008 — Validate Microsoft grounding disclosures.** Where Microsoft Foundry Bing grounding is used, approved users and privacy reviews account for Microsoft's statement that grounding data flows outside the Azure compliance boundary.
- [ ] **SEC-009 — Enforce consent and feature policy.** Disabled regions, users, repositories, or source types cannot be queried through alternate endpoints, retries, caches, or model fallbacks.
- [ ] **SEC-010 — Test deletion and retention.** User deletion, repository removal, retention expiry, and provider deletion obligations remove stored source data, index chunks, embeddings, and cached answers as specified.
- [ ] **SEC-011 — Test abuse controls.** Authentication, rate limits, request quotas, prompt-length limits, domain restrictions, and budget ceilings resist automated abuse and cost exhaustion.
- [ ] **SEC-012 — Audit access without content leakage.** Audit records identify actor, source scope, commit, decision, provider, and outcome while excluding raw private content, PII, and credentials.
- [ ] **SEC-013 — Review display and attribution terms.** UI output complies with provider attribution, citation, snippet, caching, and redistribution requirements for every enabled route.
- [ ] **SEC-014 — Verify no consumer-page scraping.** Network tests and code review confirm the system does not scrape Google/Bing pages, travel sites, or repository web pages against provider terms.

## Provider lifecycle and compliance cases

- [ ] **PROV-001 — Reject legacy Google Custom Search for new use.** Configuration cannot enable the Custom Search JSON API as a new integration; the provider's documented closure and 2027-01-01 transition/discontinuation date are recorded in implementation decisions.
- [ ] **PROV-002 — Restrict Google Vertex AI Search to its approved scope.** If selected, tests constrain it to configured websites/domains and do not present it as unrestricted general-web search.
- [ ] **PROV-003 — Reject retired Bing Search APIs.** No request is sent to legacy Bing Search APIs retired on 2025-08-11.
- [ ] **PROV-004 — Preserve Microsoft grounding annotations.** If Microsoft Foundry Bing grounding is enabled, returned citation annotations remain intact and are validated against the answer.
- [ ] **PROV-005 — Gate preview services.** Bing Custom Search preview use is disabled unless product, security, privacy, legal, and operational owners explicitly approve its preview status and configured domain boundary.
- [ ] **PROV-006 — Recheck provider lifecycle before launch.** Current official API, product, terms, supported-region, price, and retirement pages are reviewed immediately before implementation and production enablement.
- [ ] **PROV-007 — Test provider-specific fallback.** A failed or retired provider falls back only to another approved and contractually permitted route; the UI discloses changed coverage and preserves source provenance.

## Performance, resilience, and operations

- [ ] **OPS-001 — Measure end-to-end latency.** Record per-stage and end-to-end p50/p95/p99 against the approved service budgets for web search, repository retrieval, and answer generation separately.
- [ ] **OPS-002 — Load-test expected concurrency.** Sustained and burst traffic tests cover the approved launch forecast without cross-tenant leakage, uncontrolled queues, or budget overruns.
- [ ] **OPS-003 — Enforce timeouts and cancellation.** Provider, GitHub, indexing, embedding, and model calls have bounded timeouts; client cancellation stops unnecessary downstream work where supported.
- [ ] **OPS-004 — Handle 429 and `Retry-After`.** Provider and GitHub throttling follows documented backoff, jitter, and retry budgets; no retry storm occurs.
- [ ] **OPS-005 — Handle authentication and permission failures.** 401/403 responses do not trigger credential exposure, unsafe fallback, or repeated retries.
- [ ] **OPS-006 — Handle provider 5xx and network failures.** Retries are bounded, circuit breakers prevent cascading failure, and partial-result or unavailable states are explicit.
- [ ] **OPS-007 — Handle malformed and oversized responses.** Invalid payloads, unexpectedly large source sets, truncated streams, and broken annotations fail safely within resource limits.
- [ ] **OPS-008 — Apply cache rules correctly.** Cache keys include authorization scope, repository/ref/commit, provider, locale, and relevant policy settings; cache TTL and content comply with provider terms.
- [ ] **OPS-009 — Invalidate authorization-sensitive caches.** Permission revocation, repository removal, provider changes, and path-filter changes invalidate affected results promptly.
- [ ] **OPS-010 — Control model/provider spend.** Per-user, per-provider, and global budgets stop requests before approved cost ceilings; alerts fire with time to respond.
- [ ] **OPS-011 — Test indexing freshness.** Push events update approved content, missed events are reconciled, deleted content is removed, and index lag is visible against an agreed freshness SLO.
- [ ] **OPS-012 — Test graceful degradation.** When a provider, vector store, lexical index, model, or GitHub API is unavailable, remaining approved paths work with clear coverage and no permission bypass.
- [ ] **OPS-013 — Test kill switches.** Operators can disable each provider, model route, repository set, and AI synthesis independently without a redeploy or data loss.
- [ ] **OPS-014 — Exercise recovery.** Restart, queue recovery, index rebuild, checkpoint restore, and provider re-enable procedures are tested and documented.

## Observability and accessibility

- [ ] **OBS-001 — Emit operational metrics.** Capture request counts, success/error classes, latency, rate limits, index freshness, citation validation, token use, and cost by approved dimensions.
- [ ] **OBS-002 — Trace without storing sensitive payloads.** Distributed traces expose stage timing and correlation IDs but not raw prompts, private repository text, secrets, or traveller PII.
- [ ] **OBS-003 — Alert on actionable failures.** Alerts cover provider outages, citation validation regressions, permission-denial anomalies, index lag, quota exhaustion, spend thresholds, and elevated error rates.
- [ ] **OBS-004 — Support incident investigation.** A traceable audit path links an answer to the request scope, provider/model versions, repository commit, and citation metadata without exposing source content to unauthorized staff.
- [ ] **UX-001 — Show source and scope clearly.** Users can tell whether an answer used web, a named repository, or both, and can see the repository/ref/commit searched.
- [ ] **UX-002 — Show limitations and freshness.** Partial coverage, stale/undated sources, unavailable providers, unsupported scopes, and no-evidence states are visible and understandable.
- [ ] **UX-003 — Make citations usable.** Citation links have descriptive names, remain keyboard accessible, open the intended source, and do not rely on color alone.
- [ ] **UX-004 — Support assistive technology.** Search controls, result lists, errors, loading states, citations, and generated answers have labels, logical focus order, and screen-reader announcements.
- [ ] **UX-005 — Test keyboard-only use.** Users can choose a source, enter a query, inspect results, follow citations, and recover from errors without a pointer.
- [ ] **UX-006 — Test responsive and zoom layouts.** Search and citation content remain usable on narrow screens and at high zoom without hidden safety labels or horizontal overflow.
- [ ] **UX-007 — Test language and directionality.** Supported locales, non-Latin text, right-to-left layouts, and mixed-language citations render without corrupting source identity.
- [ ] **UX-008 — Distinguish AI text from source text.** The interface visually and semantically separates generated summaries, direct quotes, provider snippets, and repository excerpts.

## Release and rollout gates

- [ ] **REL-001 — Keep the feature disabled until gates pass.** Web search, repository indexing, and AI answers remain behind independent feature flags until their respective security, compliance, quality, and operations gates are met.
- [ ] **REL-002 — Complete a security review.** Threat model, penetration tests, authorization tests, prompt-injection suite, SSRF tests, and secret-scanning results are reviewed and signed off.
- [ ] **REL-003 — Complete provider and privacy review.** Provider terms, source display rules, retention, training, residency, compliance boundaries, and user disclosures are documented and approved.
- [ ] **REL-004 — Pass quality evaluation.** Golden-set relevance, citation support, answer faithfulness, abstention, multilingual behavior, and adversarial tests meet approved thresholds.
- [ ] **REL-005 — Pass load and cost testing.** Latency, availability, quotas, concurrency, cache behavior, and spend stay within approved service and budget limits.
- [ ] **REL-006 — Validate rollback and incident runbooks.** On-call owners can disable sources, revoke repository access, clear affected caches/indexes, and communicate an outage using a rehearsed plan.
- [ ] **REL-007 — Complete staged rollout.** Canary by provider, locale, user group, and repository scope; expand only when safety, quality, cost, and reliability signals remain within thresholds.
- [ ] **REL-008 — Publish accurate product documentation.** Release notes distinguish implemented functions from roadmap plans and state supported providers, data boundaries, known limitations, and how to report issues.
- [ ] **REL-009 — Obtain explicit go/no-go approval.** Product, security, privacy/legal, provider owner, and operations approve the exact launch scope; any blocked case remains visible and has an owner.

## Provider references

Recheck these official sources before implementation and before enabling a production provider because availability and terms can change:

- [Google Custom Search JSON API overview](https://developers.google.com/custom-search/v1/overview)
- [Google Vertex AI Search site search](https://cloud.google.com/use-cases/site-search)
- [Microsoft Bing Search APIs retirement notice](https://learn.microsoft.com/en-us/lifecycle/announcements/bing-search-api-retirement)
- [Microsoft Foundry Bing grounding tools](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/bing-tools)
- [GitHub REST API: repository contents](https://docs.github.com/en/rest/repos/contents)
- [Project provider status and notes](../wiki/Search-Provider-Status.md)
- [Repository knowledge design](../wiki/Repository-Knowledge.md)
- [Search and AI knowledge design](../wiki/Search-and-AI-Knowledge.md)
