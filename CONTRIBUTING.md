# Contributing

Copyright (c) 2026 Kartik Gurnani. All rights reserved. See [LICENSE](LICENSE).

## Ownership terms

Travel Management Portal is proprietary software owned in full by **Kartik Gurnani**. By submitting a contribution (pull request, patch, document, or design), you assign to the Owner all rights in that contribution, to the extent permitted by law, and agree it may be used, modified, and distributed under the project licence without further permission or payment.

## Workflow

1. Open or claim an issue first for anything larger than a typo fix. Community suggestions live in Discussions (see [docs/COMMUNITY.md](docs/COMMUNITY.md)).
2. Branch: `feat/<short-name>`, `fix/<short-name>`, `docs/<short-name>`, `integration/<provider>`.
3. Follow the pull request template completely — including database, provider, and security checklists.
4. Conventional commits: `feat(city): add Goa cab zones`, `fix(booking): …`.
5. Update docs and `CHANGELOG.md` (Unreleased) with your change.
6. Significant decisions need an ADR in `docs/adr/`.

## Rules that always apply

- No secrets in commits. Use `.env.example` shapes only.
- No scraping of third-party travel sites against their terms. Providers go through adapters (see `docs/INTEGRATIONS.md`).
- Database changes must be reversible and backward-compatible within a release.
- Respect the polyglot-persistence rules in `docs/DATABASES.md` — no cross-database joins.
