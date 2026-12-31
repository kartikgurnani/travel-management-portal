# Price-verification fallback and provider re-pricing

**Status:** Design and policy documentation; not a statement that live enforcement is deployed.
**Applies to:** The price-verification UI preview and the future server-side search/checkout contract.
**Related:** [Multi-model AI layer](MULTI_MODEL_AI_LAYER.md) · [Price-verdict schema](schemas/price-verdict.schema.json) · [Price-check response schema](schemas/price-check-response.schema.json) · [Aggregator adapter specification](../integrations/AGGREGATOR_ADAPTER_SPEC.md) · [Traveller web preview](../../apps/web/README.md)

## 1. Implementation boundary

The current `main` baseline includes PR #6: a Next.js traveller-facing UI preview using illustrative fixtures only. It demonstrates how provider attribution, a provider quote, advisory-verification states, and explanations may be presented. It does **not** implement live provider calls, AI/model calls, an API server, or booking/payment integration. The UI fixtures are not live inventory, a price check, or proof that a provider has confirmed availability.

This document specifies the safety policy that a future server implementation must enforce. The current code models and tests parts of the presentation/policy only. A browser view model or client-side check is never an enforcement boundary; live quote validation, consent binding, and checkout blocking must be implemented server-side.

## 2. Terms and source of truth

- **Provider quote:** The amount, currency, availability, and terms returned by the provider/aggregator for a specific offer. It remains the sole source of the displayed and bookable amount. Preserve the source provider's identity, attribution, original offer token/reference, and quote facts as received; do not replace them with model output.
- **Advisory verdict:** A schema-valid AI assessment attached to an offer. [`price-verdict.schema.json`](schemas/price-verdict.schema.json) permits `OK`, `SUSPECT`, `STALE`, and `DUPLICATE`. It requires `offerToken`, `status`, `confidence`, `modelAlias`, and `checkedAt`, with optional `modelId`, provider, path, and explanation. The schema has **no price field**. These statuses describe the advisory check, not provider confirmation or permission to charge.
- **`UNVERIFIED`:** UI presentation state meaning that there is no usable, validated advisory verdict for this offer. It is not an AI verdict, does not mean the price is approved, and does not mean the provider quote is necessarily invalid. It does not assert that a check ran.
- **Quote expiry/unavailability:** A provider-side validity or inventory result. This is distinct from an AI check failing. A quote can be expired/unavailable even when an AI verdict was previously `OK`; conversely, AI may fail while the provider quote remains available for display pending re-pricing.

`checkedAt`, `confidence`, and `modelId` describe an actual validated model result. Never synthesize them when a call did not produce such a result. In particular, no timestamp should be rendered as if a check occurred when all tiers failed or were skipped.

## 3. Non-negotiable invariants

1. **The provider remains authoritative for money and inventory.** Keep the original provider quote and attribution intact when AI times out, a cost/budget limit is reached, no eligible model is available, output fails schema validation, or confidence remains below threshold after escalation. The app may show the quote as unverified, but may not silently discard or rewrite its source facts.
2. **AI cannot set or change the amount.** A verdict may flag or explain an offer; it must not set the displayed, accepted, booked, authorized, or charged amount. Do not derive a price from an explanation, confidence score, model response, or purported model correction.
3. **A missing verdict is not a positive verdict.** Do not convert model failure, missing fields, invalid JSON, or exhausted escalation into `OK`, or fabricate `checkedAt`, confidence, or `modelId`. Use the presentation state `UNVERIFIED` when no validated advisory verdict exists.
4. **Separate advisory and provider failures.** Record/report an AI failure separately from a provider timeout, expiry, unavailable inventory, or repricing mismatch. AI failure alone does not invalidate the source quote; provider quote invalidity blocks checkout regardless of AI status.
5. **Re-price before every booking commitment.** Only a server-side call to the original provider adapter, using the offer token tied to that provider quote, can establish the current bookable amount and availability.
6. **Fail closed at checkout.** If the provider cannot confirm a usable quote or if required comparisons/consent cannot be completed, do not proceed to booking or charge. Return the traveller to search with a clear, non-misleading result.

## 4. Advisory tier path and deterministic fallback

The intended model path for an eligible check is **T1 → T2 → T3**, with schema, confidence, budget, timeout, and eligibility gates at each step. T1 is the fast/low-cost attempt; T2 handles escalation; T3 is a capped premium judge for remaining eligible disagreements or low-confidence cases. The actual usable verdict is the first result that passes the applicable schema and confidence gates; the policy must not call a low-confidence result `OK` merely to avoid a fallback. Follow configured per-tier caps and avoid unbounded retries.

**T0** is deterministic code, not a model: validate the original offer/quote shape and currency/amount representation, token/provider association, expiry/staleness, duplicate keys, and other configured mechanical rules. T0 validates facts and enforces quote lifecycle; it does not invent missing provider data or approve a price. The provider quote is obtained from the provider adapter independently of AI. If the advisory path cannot yield a usable verdict, the deterministic/provider path remains the source of the offer; show its provider quote as `UNVERIFIED` if it is still displayable. Checkout still requires fresh provider re-pricing.

| Check outcome | Advisory/UI outcome | Quote handling | Checkout consequence |
|---|---|---|---|
| T1 result passes schema and confidence gate | Show its schema status and genuine provenance | Preserve provider amount and attribution | Still re-price with provider before booking |
| T1 fails gate or has low confidence; T2 eligible | Escalate to T2 | Keep the same source quote; no interim model result alters it | Still re-price with provider |
| T2 fails gate/low confidence; T3 eligible under policy and budget | Escalate to T3 | Keep source quote | Still re-price with provider |
| Timeout, budget exhausted, no eligible model, invalid output, or low confidence after T3 | `UNVERIFIED`; record failure reason separately | Keep source quote/attribution if displayable; no fabricated verdict metadata | Re-price before any booking; AI failure does not authorize or prohibit provider confirmation |
| T0 or provider check establishes quote expired/unavailable | Show provider/quote state accurately, not as an AI failure | Do not present as currently bookable | Block checkout and return to search |
| Valid `SUSPECT`, `STALE`, or `DUPLICATE` verdict | Show the actual advisory flag and explanation where appropriate | Do not change amount; apply explicit product policy to visibility | Never treat status as provider re-price; checkout follows provider contract |

If a provider quote itself is not available, there is no source-provider price to retain as a current offer. Do not turn an AI-only observation or cached amount into a fresh quote. Preserve provenance for any historical/cached display, label its age/limitations, and require a new provider search/re-price before booking.

## 5. Re-price-before-booking contract

### Request and authoritative checks

1. The browser sends an opaque **offer token** and an idempotency key to the server. A token must resolve server-side to the original provider/adapter, provider offer reference, quote revision, and relevant search context. It must not be a client-editable provider selector or amount.
2. The server validates token integrity, ownership/authorization, binding to the requested traveller/session and offer, and expiry. It calls **that same original provider's adapter** to obtain a fresh quote. It must not substitute another provider's inventory under the same token or rely on an AI verdict, cached search result, or client-submitted amount.
3. The server compares the fresh response to the displayed/accepted quote using exact money and offer fields. Amounts are integer minor units (for example, paise/cents) plus an explicit currency code—never binary floating-point comparisons or rounded display strings.
4. The comparison covers at least:
   - exact amount in minor units and currency;
   - current availability/bookability;
   - key offer identity and terms material to the traveller, such as dates/route or property/room, fare/cabin, baggage, refund/cancellation conditions, occupancy, and included fees/taxes as applicable;
   - provider and offer identity, quote revision, and quote validity/expiry.
5. The server returns a typed result. It must not mark an offer confirmed until all required comparisons and provider confirmation steps pass.

### Outcome contract

| Provider re-price result | Server/UI action | Booking/payment rule |
|---|---|---|
| Exact amount/currency, availability, identity, and key terms unchanged; provider confirms validity | Return a fresh confirmation bound to the newly validated quote/revision, with expiry | Proceed only against this confirmed quote, subject to provider booking semantics and final validity checks |
| Amount or material term changed, but provider returns a bookable replacement | Return the complete new quote, exact delta, changed terms, and a new quote token/revision | Stop for explicit traveller consent to the changed quote. Consent must bind to that exact new token/revision and terms; any subsequent change requires consent again and another validation |
| Original token is expired, offer unavailable, identity/provider mismatch, material data missing or inconsistent, adapter error/timeout, or response cannot be safely compared | Return a blocking error/state and direct the traveller back to search | Do not book, authorize/capture payment, or silently retry against a different provider or old amount |

A displayed delta is not consent. Consent must be an affirmative server-verifiable action tied to the exact new quote version; an earlier click, general terms acceptance, or acceptance for a different quote does not qualify. If a provider requires a final booking call that can return a changed price, treat it as a new change and stop for consent before proceeding where the provider protocol permits; otherwise fail/rollback safely and do not charge an unconsented amount.

### Sequence

```mermaid
sequenceDiagram
  actor Traveller
  participant UI as Next.js UI
  participant API as Server checkout API
  participant T0 as Deterministic quote checks
  participant AI as Advisory router T1→T2→T3
  participant Adapter as Original provider adapter
  participant Pay as Payment/booking service

  UI->>API: Search results with source quote + offer token
  API->>Adapter: Search / retrieve provider offer
  Adapter-->>API: Provider quote + provider identity/revision
  API->>T0: Validate shape, ownership, expiry, currency/amount
  API->>AI: Advisory check (optional, gated)
  AI-->>API: Valid verdict or failure
  API-->>UI: Source quote + attribution + verdict or UNVERIFIED
  Traveller->>UI: Select offer / proceed
  UI->>API: offer token + idempotency key
  API->>T0: Validate token ownership, revision, expiry
  API->>Adapter: Re-price original provider offer
  Adapter-->>API: Fresh quote, availability, terms, expiry
  API->>T0: Compare exact money, identity, availability, key terms
  alt Unchanged and valid
    API-->>UI: Confirmed fresh quote token/revision
    UI->>API: Continue booking against confirmed quote
    API->>Pay: Book/pay only for confirmed provider quote
  else Changed but bookable
    API-->>UI: New quote + delta + new token/revision; require consent
    Traveller->>UI: Explicitly consent to this exact revision
    UI->>API: Consent bound to new token/revision
    API->>Adapter: Revalidate if token/quote requires it
    API->>Pay: Book/pay only for consented confirmed quote
  else Expired, unavailable, mismatch, or adapter failure
    API-->>UI: Block checkout; return to search
  end
```

## 6. Ordering, idempotency, expiry, and concurrency

- **Ordering:** Obtain/retain the provider quote first; run advisory checks independently. At checkout, validate the token and re-price with the provider before creating a booking commitment or initiating payment authorization/capture. If provider booking requires a reservation/hold, keep it bound to the confirmed quote and provider expiry. No AI action belongs in the payment amount path.
- **Expiry:** Use provider-provided expiry/TTL when available and a conservative server-enforced bound otherwise. An expired offer token cannot be revived by a recent AI check or browser cache. Re-price again when the confirmation or provider hold expires, or when a provider's booking protocol requires it.
- **Idempotency:** Make re-price and booking operations idempotent by caller-scoped idempotency key plus offer token/revision and operation. Repeating a request must not create duplicate bookings/charges or accidentally accept a newer price. Return the recorded outcome for the same request identity; a fresh consent/quote revision is a new action.
- **Concurrency:** Bind consent to a quote revision and terms hash. Use optimistic version checks/atomic state transitions so two tabs or parallel retries cannot overwrite a newer quote, consume consent twice, or race booking against a superseded revision. Any changed revision invalidates prior consent.
- **Provider ownership:** Store the provider identity with the opaque token. Only its adapter may re-price that offer. Provider failover for general search is not an acceptable substitute for repricing a selected offer; return to search to select a new provider offer instead.
- **Fail closed:** Adapter timeout, malformed response, missing required comparison field, currency ambiguity, provider mismatch, stale revision, and uncertain booking/payment result all block a new charge until reconciled safely. Do not interpret infrastructure failure as unchanged price.

## 7. Logging, audit, and privacy

Record enough structured evidence to reconstruct decisions: correlation/request ID; offer token fingerprint (not a reusable raw secret); provider and adapter; quote/revision identifiers; source and repriced amount/currency; comparison outcome and material-term change categories; expiry; advisory tier attempts, status, genuine model alias/ID when present, confidence and checked time only when valid; failure category; consent revision/hash and timestamp; idempotency outcome; booking/payment reference and final result. Keep AI failure and provider failure as distinct event types.

Do not log credentials, payment data, full traveller PII, or unnecessary raw prompts/provider payloads. Minimize or redact route/property and booking details to the audit purpose, restrict access, and apply documented retention. If raw payload retention is required for dispute/audit, store it in a protected, access-controlled location with appropriate redaction and retention controls. Never include secrets or payment instruments in model prompts.

## 8. Rollout and verification plan

1. **Policy/contract tests:** Implement explicit result types for `UNVERIFIED`, provider quote outcomes, unchanged/changed quote, and blocking errors. Validate schemas and ensure model output cannot include or mutate money.
2. **Mock-adapter tests:** Exercise same-provider token ownership, exact amount/currency comparison, material-term comparison, expiry, availability, adapter timeout/malformed output, and provider mismatch. Assert that every unsafe case blocks checkout.
3. **Consent/idempotency tests:** Verify delta display, consent bound to a specific quote revision/terms hash, consent invalidation on any subsequent change, duplicate request handling, two-tab races, and no duplicate charge/booking.
4. **Failure injection:** Simulate each AI failure (timeout, budget exhaustion, no eligible model, schema invalid, low confidence through T3) and verify the original quote and attribution remain unchanged, no synthetic metadata is shown, and UI says `UNVERIFIED`. Separately simulate provider expiry/unavailability and verify a provider-state outcome, not an AI-failure label.
5. **Shadow mode:** Compare repricing results against provider ground truth without authorizing bookings; inspect mismatch, timeout, and audit metrics. Do not present shadow results as live validation.
6. **Flagged release:** Enable server-side reprice for controlled provider/traffic cohorts, with operational dashboards, rollback/kill switches, reconciliation procedures, and alerting before expanding. Never enable charge/booking for a path that lacks safe provider confirmation and consent enforcement.

| Test scenario | Required assertion |
|---|---|
| AI timeout, depleted tier budget, no eligible model | Keep source quote/attribution; show `UNVERIFIED`; no fabricated checked time/confidence/model ID; provider checkout path remains independent |
| Invalid schema output; confidence below gate after T3 | No usable verdict; retain quote; `UNVERIFIED`; record failure; do not silently accept verdict |
| Valid advisory status including `OK` | Provider amount remains unchanged; `OK` is not a price guarantee; checkout still re-prices |
| Exact provider quote unchanged | Confirm fresh provider quote/revision; booking uses that quote only |
| Amount changed by one minor unit or currency changed | Treat as changed; show exact delta/new terms; require consent on new revision |
| Availability or a material term changed | Require explicit consent if provider returns a bookable new quote; otherwise block and search again |
| Expired token, provider mismatch, adapter timeout, malformed response | Block booking/payment; do not charge old or AI-produced amount; return to search |
| Consent replayed after quote revision change | Reject stale consent; require consent to current quote |
| Duplicate checkout request or concurrent tabs | Idempotent result; no duplicate booking/charge or acceptance of superseded quote |

## 9. Current implementation caveat

The policy above is a target contract, not evidence of production enforcement. The current branch's preview uses illustrative fixtures only and implements no live providers, AI calls, API server, booking, payment, or server-side reprice. Before real checkout is enabled, the server must own quote tokens, provider adapter calls, exact comparisons, consent binding, idempotency, audit events, and fail-closed behavior. Client-side display logic alone cannot satisfy this contract.
