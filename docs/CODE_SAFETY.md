# Code safety — GitHub review, pull & protection standards

Copyright (c) 2026 Kartik Gurnani. All rights reserved. Owner: Kartik Gurnani.

## Branch & PR rules
- `main` is protected: no direct pushes, no force-push, deletions blocked.
- Every change lands by **pull request** using `.github/PULL_REQUEST_TEMPLATE.md` (complete — including database, provider, and security checklists).
- **Required reviews:** at least 1 approval (owner approval required for `docs/ARCHITECTURE.md`, `docs/DATABASES.md`, `.github/`, `infra/`, payment/booking modules — enforced via CODEOWNERS).
- **Required status checks** must pass before merge: CI build/lint/typecheck/tests, dependency scan, secret scan, container scan (wired in Phase 1 CI).
- PRs must be up to date with `main`, conversations resolved, and squash-merge with conventional-commit titles (`feat(city): …`).
- Branch naming: `feat/…`, `fix/…`, `docs/…`, `integration/<provider>`. Delete branches after merge.

## Safety automation (GitHub-native)
- Secret scanning + push protection; Dependabot alerts + security updates; CodeQL-style SAST in CI; dependency review on PRs (fail on high-severity additions).
- Signed commits encouraged (verified) for owner and maintainers; release tags protected.
- CODEOWNERS: `* @kartikgurnani` — all paths owner-reviewed until maintainers are added.

## Releases
- Releases use `docs/releases/TEMPLATE.md` + `.github/release.yml` categories; every release includes upgrade + rollback steps, especially for migrations.
- Hotfixes: dedicated `hotfix/…` branch from the release tag, same PR rules, expedited review by owner.

## Contributor terms
Contributions are assigned to the Owner under LICENSE/CONTRIBUTING.md. No PR merges without the template checklists completed.
