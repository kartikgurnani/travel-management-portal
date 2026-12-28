# ADR 0003 — Provider adapter pattern

- Status: Accepted · Owner: Kartik Gurnani

## Context
Providers differ in API availability (full booking API vs affiliate vs metasearch deep link), terms, caching, and attribution. See docs/INTEGRATIONS.md.

## Decision
All providers sit behind one adapter contract in packages/provider-sdk, with capabilities() declaring live/indicative pricing, TTLs, and attribution. Raw payloads archived in MongoDB; checkout always re-validates price.

## Consequences
Providers can be added, swapped, or downgraded (API→affiliate) without touching booking core; compliance rules are enforced in one place.
