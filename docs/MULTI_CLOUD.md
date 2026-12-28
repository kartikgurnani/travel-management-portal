# Multi-cloud plan — Azure, AWS & GCP

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

## Principle
The portal is **cloud-agnostic by design** and **operated multi-cloud through the owner's separate Multi-Cloud Manager repository**. Application code never calls a cloud SDK directly; infrastructure differences live in the manager's Terraform/provider modules.

## How it is managed
- **Multi-Cloud Manager repo (owner: Kartik Gurnani)** owns: landing zones, VPC/VNet design, Kubernetes/Container Apps clusters, managed databases, object storage, CDN, WAF, DNS, certificates, secrets (KMS/Key Vault/Secret Manager), IAM, budgets/alerts, and backup policies for Azure, AWS, and GCP.
- **This repo** owns: application containers, Helm values per environment, and the logical service map (ARCHITECTURE.md). The manager consumes/publishes this app as a versioned container image + config contract.
- One primary cloud runs production at launch; the other two are used for staging, disaster-recovery standby, and evaluation. Active-active is a Phase 4 decision (see ROADMAP.md).

## Service mapping (same logical service, three clouds)
| Logical need | AWS | Azure | GCP |
|---|---|---|---|
| Containers/Kubernetes | EKS | AKS | GKE |
| PostgreSQL | RDS/Aurora PostgreSQL | Azure Database for PostgreSQL | Cloud SQL for PostgreSQL |
| MySQL | RDS/Aurora MySQL | Azure Database for MySQL | Cloud SQL for MySQL |
| MongoDB | Atlas (or DocumentDB) | Atlas (or Cosmos DB for MongoDB) | Atlas |
| Search | OpenSearch | Azure AI Search (or self-managed ES on AKS) | Vertex AI Search / self-managed ES on GKE |
| Vector | OpenSearch k-NN / Qdrant on EKS | Qdrant on AKS | Qdrant on GKE |
| Cache/queues | ElastiCache Redis | Azure Cache for Redis | Memorystore Redis |
| Object storage | S3 | Blob Storage | GCS |
| CDN/WAF | CloudFront + WAF | Front Door + WAF | Cloud CDN + Cloud Armor |
| Secrets/KMS | Secrets Manager + KMS | Key Vault | Secret Manager + KMS |
| DNS/certs | Route 53 + ACM | Azure DNS + Key Vault certs | Cloud DNS + Certificate Manager |

## Portability rules for this codebase
1. 12-factor config only (env vars); no cloud SDKs in app code; storage/search behind the same interfaces as providers.
2. Infrastructure-as-code lives in Multi-Cloud Manager; this repo must deploy identically from a container image + env contract on any of the three clouds.
3. Data gravity is respected: PostgreSQL is the transactional truth; moving clouds means managed-service migration with PITR + replication, rehearsed before any switch.
4. Cost guardrails: budgets and alerts per cloud in the manager; CDN caching reduces egress and origin load everywhere.

## Roadmap hooks
Phase 2: primary cloud production + one standby. Phase 3: multi-region within primary cloud. Phase 4: evaluate active-active across clouds with CDN/DNS steering.
