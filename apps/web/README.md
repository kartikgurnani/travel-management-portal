# Traveller web preview

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

This Next.js app is the traveller-facing UI preview for price-verification status on search offers. It shows provider attribution, the provider quote, advisory-check state, a checked-at time, and an explanation. Its re-pricing panel simulates unchanged, changed, and unavailable provider-quote outcomes. The current page uses illustrative fixtures; live travel-provider APIs, AI verification, booking, and payment are not connected.

## Run locally

```bash
pnpm install
pnpm --filter travel-portal-web dev
```

Open `http://localhost:3000`. Run `pnpm --filter travel-portal-web test` for fallback/re-pricing policy tests, `pnpm --filter travel-portal-web typecheck` for TypeScript validation, and `pnpm --filter travel-portal-web build` to build the app.

## Price integrity and fallback behavior

The displayed amount is always labeled as a provider quote. Advisory statuses never replace the provider's price. An unverified offer remains visible with its source and a clear note that no usable check was recorded. The interactive panel is simulation only: actual checkout must re-price through the original provider, compare the fresh quote, require consent for changes, and fail closed on errors. See the [detailed fallback and re-pricing contract](../../docs/ai/PRICE_VERIFICATION_FALLBACK_AND_REPRICING.md).

The `SearchOffer` view model is an app-level presentation contract for the search UI. When the API implementation is added, map the existing price-verdict response into this view model and remove the demo fixtures; do not treat the fixture values as live inventory.
