# DRAFT — not published

## Release draft — version TBD · date TBD

**Owner:** Kartik Gurnani · **Codename/theme:** Price-verification fallback and re-pricing preview
**Release status:** Draft only. No version has been selected; no tag or GitHub release exists, and this document does not create or announce one.

### Highlights
- Adds an interactive traveller-facing preview for browsing sample travel offers and seeing provider attribution alongside advisory price-verification states.
- Demonstrates how an unverified offer can remain visible with its source quote, without implying that AI approved the price.
- Includes an interactive repricing demonstration using sample scenarios only; it illustrates unchanged, changed, or unavailable quote outcomes and is not connected to provider inventory or checkout.

### City-wise booking
- No live city inventory, booking bundles, or city-specific provider functionality is included in this preview.

### Provider integrations
- No live provider adapters or provider API calls are connected. Offer values and repricing outcomes use illustrative fixtures only; they do not represent available or bookable inventory.
- No AI/model calls, API server, booking integration, or payment integration is implemented.

### What's new (details)
- **Traveller preview:** Shows sample offers, provider-source labels, advisory states, timestamps/explanations where supplied by fixtures, and an unverified presentation state when no usable advisory verdict is present.
- **Repricing demonstration:** Walks through sample quote comparisons to communicate the intended need to re-price with the original provider and obtain explicit consent if a bookable quote changes. The demonstration does not validate a real quote or authorize a booking.

### Bug fixes
- No release-level bug-fix claims are made in this draft.

### Security
- No live credentials, payment handling, or provider connections are part of the preview. Do not enter sensitive traveller or payment data; sample screens are not a secure checkout.

### Database & infrastructure changes
- None. No migrations or infrastructure changes are required for the preview.

### Breaking changes
- None. The proposed preview does not introduce a production API or data contract migration.

### Upgrade / migration steps
1. No data migration or production upgrade is required. To inspect the UI preview locally, follow the instructions in [`apps/web/README.md`](../../apps/web/README.md); it uses fixtures only.

### Rollback plan
- No database rollback is needed. Stop using/revert the preview build or return to the prior application version; no production booking or payment state is created by this preview.

### Known issues
- All offer and repricing scenarios are illustrative. They do not establish price accuracy, availability, provider confirmation, AI verification, or bookability.
- Live provider adapters, AI calls, API enforcement, booking, and payment are not implemented. Any future real checkout must perform server-side re-pricing with the original provider and enforce explicit consent for changed quotes, as described in [Price-verification fallback and provider re-pricing](../ai/PRICE_VERIFICATION_FALLBACK_AND_REPRICING.md).
- This is a proposed preview only; it is not published and must not be described as a production feature.

### Community feedback incorporated
- No feedback is attributed to this draft.

### Contributors
- Kartik Gurnani

---
*Full automated notes:* Not available; no GitHub release has been created.
