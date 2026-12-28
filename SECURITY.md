# Security policy

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

## Reporting a vulnerability

Do **not** open a public issue. Contact the owner, Kartik Gurnani, via GitHub (@kartikgurnani) and request a private reporting channel, or use GitHub's private vulnerability reporting if enabled on this repository.

Include: affected component, reproduction steps, impact, and any logs with secrets/PII removed.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:bf649d5a4e7d481a2f3252cc871d5ffe04bd8b63dfd40b82ef5db2064caa77c8 -->

## Local data layer

The Compose stack is for development with synthetic data on a trusted machine. Some services have no authentication configured or use sample credentials. Use Docker Engine 28 or newer and keep published ports on IPv4 loopback. Local processes and containers on the Compose network can still reach the services, so loopback binding is not a substitute for authentication.

See [local upgrade instructions](docs/DEPLOYMENT.md#local-data-layer-upgrade) if you already have the stack running. Production controls are described in the [security architecture](docs/SECURITY_ARCHITECTURE.md).

## Rules for everyone

<!-- /coderabbit-ai-generated:v1 -->

- Never commit `.env`, API keys, tokens, certificates, or database dumps.
- Never post passwords, full card numbers, OTPs, or full booking PNRs in issues, PRs, or discussions.
- Payment card data is handled only by the payment provider; it is never stored in this system's databases.
