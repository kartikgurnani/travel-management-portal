<!--
Thank you for contributing to Travel Management Portal.
Owner: Kartik Gurnani. By opening this PR you agree your contribution is
assigned to the Owner under LICENSE / CONTRIBUTING.md.
Keep this template complete — incomplete PRs will be sent back.
-->

## Summary

<!-- One or two sentences: what changes and why. Link the issue/PRD. -->

## Type of change

- [ ] Feature (new user-facing capability)
- [ ] Fix (bug, regression, or incorrect behaviour)
- [ ] Provider integration (new/changed adapter)
- [ ] Database / migration
- [ ] Search / indexing (Elasticsearch / vector)
- [ ] Performance
- [ ] Security
- [ ] Documentation only
- [ ] Refactor / chore / CI

## Related issues

<!-- e.g. Closes #123 · Relates to #456 · Roadmap phase: docs/ROADMAP.md Phase 2 -->

## What changed

<!-- Bullet the user-visible and technical changes. Name affected services, apps, and databases. -->

-
-

## City-wise booking impact

<!-- Does this touch city pages, city search, or booking bundles? Which cities/flows? N/A if none. -->

## Provider impact

<!-- Providers affected (Google, Bing, Skyscanner, MakeMyTrip, Booking.com, …), adapter(s) changed, sandbox/live mode, ToS/compliance check. N/A if none. -->

## Database impact

- [ ] No database change
- [ ] PostgreSQL migration (name it; reversible?)
- [ ] MySQL change
- [ ] MongoDB schema/index change
- [ ] Elasticsearch mapping/index change (reindex needed?)
- [ ] Vector collection / embedding model change (re-embed needed?)
- [ ] Redis key/TTL change

<!-- Migrations must be backward-compatible within a release (expand → migrate → contract). State rollback steps. -->

## Screenshots / recordings

<!-- Required for UI changes: before/after. Attach video for booking-flow changes. -->

## Test plan

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E / booking-flow test added/updated
- [ ] Manual test in sandbox provider mode
- [ ] Manual test on mobile + desktop widths

<!-- List the exact commands/scenarios you ran and their results. -->

## Security & privacy checklist

- [ ] No secrets, tokens, or PII in code, logs, fixtures, or screenshots
- [ ] Auth/authorisation checked (user cannot access another user's booking)
- [ ] Input validation on new endpoints
- [ ] Payment data handled only via the payment provider (no card data stored)

## Performance checklist

- [ ] No N+1 queries introduced
- [ ] Search latency checked (Elasticsearch query cost)
- [ ] Caching considered for hot paths

## Release notes

<!-- One line for CHANGELOG / release notes, written for a traveller or operator, not a developer. -->

## Checklist

- [ ] I read CONTRIBUTING.md and followed its conventions
- [ ] Title follows conventional commits (`feat(city): …`, `fix(booking): …`)
- [ ] Docs updated (architecture / API / integrations) where behaviour changed
- [ ] ADR added/updated if this is a significant architectural decision
- [ ] CHANGELOG.md updated under Unreleased
- [ ] I did not commit `.env`, credentials, or generated data volumes
