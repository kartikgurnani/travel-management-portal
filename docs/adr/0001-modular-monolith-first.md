# ADR 0001 — Modular monolith first

- Status: Accepted · Owner: Kartik Gurnani

## Context
The portal needs many modules (identity, cities, search, providers, booking, payments) but starts as a small team and unproven provider contracts.

## Decision
One NestJS deployable with strict module boundaries (each module owns its tables/events). Extract services (search, providers first) only in Phase 3 when load/team triggers are met.

## Consequences
Fast iteration and one transaction boundary for booking+payment; discipline required to keep modules separable.
