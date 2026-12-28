# Release notes — AI price-verification presentation pack

**Unreleased** · Owner: Kartik Gurnani · Follows [TEMPLATE.md](TEMPLATE.md)

### Highlights
- Stakeholder presentation script for the multi-model AI price-verification layer: why several model families check prices, how tiered routing keeps costs sane, and how three-level fallback routing keeps verification running when a model or provider path is unavailable.
- End-user release notes (below and in CHANGELOG "Unreleased") explaining, in plain language, how travellers benefit.

### City-wise booking
- No city model changes. Price checks remain scoped by `cityId` and route; semantic city search resolves natural-language queries to structured city filters plus vector results.

### Provider integrations
- No new travel-provider calls. The script documents the AI access paths behind price checking: Manus proxy, OpenAI and Anthropic direct APIs, Vertex AI (Gemini + Model Garden Claude/Llama), Azure OpenAI, and Azure AI Foundry (Llama/open models).

### What's new (details)
- `docs/ai/AI_PRICE_VERIFICATION_PRESENTATION.md` — 12-slide talk track with timing, anticipated stakeholder questions, and a dedicated fallback-routing slide (within-tier re-resolution → cross-path failover → graceful tier degradation → deterministic provider-labelled display).
- `docs/ai/README.md` — index link to the script.
- `CHANGELOG.md` — Unreleased entry with end-user benefit notes.

### Bug fixes
- None (documentation only).

### Database & infrastructure changes
- None. No migrations, mappings, or embedding changes. The script references the future `price_checks` / `ai_model_routes` / `ai_invocations` tables defined in the AI layer spec.

### Breaking changes
- None.

### Upgrade / migration steps
1. None — docs only. Merge the branch; no environment or deployment changes.

### Rollback plan
- Revert the single docs commit; no data or runtime impact.

### Known issues
- None. Production enablement still follows the spec's pilot → shadow → flagged rollout; Vertex/Azure regions and the premium-tier budget cap remain open stakeholder decisions (script Slide 11).

### Community feedback incorporated
- Requested directly by the owner (Kartik Gurnani) as a stakeholder communication follow-up to the multi-model AI layer work.

### Contributors
- Kartik Gurnani (owner).

---

## How this helps end users

- **Prices you can trust:** fares from Skyscanner, MakeMyTrip, Booking.com and other providers are cross-checked across providers before ranking — stale caches, near-duplicate listings, and currency mismatches are flagged rather than silently shown or hidden.
- **Honest labels:** results show the provider price source and a "price checked across N providers" timestamp, so travellers know when a fare was last verified.
- **Plain-language explanations:** when fares for the same flight or hotel differ, the portal explains why — fees, refundability, baggage — instead of leaving travellers to guess.
- **No AI surprises at checkout:** AI only checks and explains; the charged price always comes from the provider's own re-pricing step and the PostgreSQL ledger.
- **Search that understands you:** natural-language city search ("beach city near Goa under ₹15k") returns real cities and real offers via the vector layer — never invented inventory.
- **Reliable when models are down:** fallback routing (model → provider path → tier) keeps verification running across Manus, OpenAI, Anthropic, Vertex AI, and Azure; if AI is unavailable, provider prices still display with source labels and checkout is never blocked.

*Full automated notes:* (GitHub generated, filtered by .github/release.yml)
