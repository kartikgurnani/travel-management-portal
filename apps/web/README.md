# Traveller web preview

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

This Next.js app is the first traveller-facing UI slice for price-verification status on search offers. It shows provider attribution, the provider quote, advisory-check state, a checked-at time, and an explanation. The current page uses clearly labeled illustrative fixtures; live travel-provider APIs and AI verification are not connected yet.

## Run locally

```bash
cd apps/web
npm ci
npm run dev
```

Open `http://localhost:3000`. `npm run typecheck` checks TypeScript and `npm run build` builds the app.

## Price integrity and fallback behavior

The displayed amount is always labeled as a provider quote. Advisory statuses never replace the provider's price. An unverified offer remains visible with its source and a clear note that no check was recorded. Actual checkout must continue to use provider re-pricing as defined in `docs/ai/MULTI_MODEL_AI_LAYER.md`.

The `SearchOffer` view model is an app-level presentation contract for the search UI. When the API implementation is added, map the existing price-verdict response into this view model and remove the demo fixtures; do not treat the fixture values as live inventory.
