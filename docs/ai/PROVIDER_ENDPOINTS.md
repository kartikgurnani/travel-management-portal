# AI provider endpoints — Vertex AI, Azure OpenAI & direct APIs

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

How each requested family is reached. Base URLs are templates — real values come from environment/secrets at deploy time (see `.env.example` additions in this PR). Model IDs are resolved from live catalogs/deployments; examples below use *families*, not frozen IDs.

## 1. Manus AI (built-in proxy)

- **Access:** Manus runtime proxy, OpenAI-compatible Chat Completions. Sandbox: `OPENAI_API_KEY` + `OPENAI_API_BASE` preconfigured; catalog via `GET {OPENAI_API_BASE}/models`. Webdev/server contexts use the platform-injected equivalents. Never expose to the browser.
- **Families available (live-checked Dec 2026):** OpenAI (`gpt-6-luna`, `gpt-6-sol`, `gpt-6.1-sol`, `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5.5`) and Google (`gemini-3.8-flash`, `gemini-3-flash-preview`, `gemini-3.1-pro-preview`). All listed entries support tools + JSON-schema structured output on the proxy. Entries marked deprecated (several GPT-5 variants, shutdown 2026-12-11) are excluded by the router.
- **Request shapes:** family-specific token/reasoning keys per catalog `thinking_param` (OpenAI: `reasoning.effort` + `max_completion_tokens`; Gemini: `max_tokens` + thinking key; Claude if listed: `max_tokens` > `thinking.budget_tokens`). Always send an explicit `model` and, for structured output, strict JSON schema.

## 2. ChatGPT / OpenAI

- **Direct:** `https://api.openai.com/v1/chat/completions`, `Authorization: Bearer {OPENAI_API_KEY}`. Use for models/deployments not in the Manus catalog. Reasoning models: `max_completion_tokens` + `reasoning.effort`.
- **Via Azure:** see §5 (same GPT models, Azure-hosted deployments).

## 3. Gemini (Google) — direct + Vertex

- **Direct Google AI:** `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` with API key. Suitable for dev/staging.
- **Vertex AI (production path):** `https://{VERTEX_REGION}-aiplatform.googleapis.com/v1/projects/{GCP_PROJECT_ID}/locations/{VERTEX_REGION}/publishers/google/models/{model}:generateContent`, OAuth2 via GCP service account (Workload Identity in Kubernetes). Region pinned per environment; costs land on the GCP bill governed by Multi-Cloud Manager budgets.

## 4. Claude (Anthropic) — direct + Vertex Model Garden

- **Direct:** `https://api.anthropic.com/v1/messages` with `x-api-key` + `anthropic-version` headers. Extended thinking: `thinking {type: enabled, budget_tokens}` with `max_tokens` strictly greater.
- **Vertex Model Garden:** Claude models are available as partner models in Model Garden, called through Vertex regional endpoints (`.../publishers/anthropic/models/{model}:rawPredict` style routes per current docs) under GCP IAM. Prefer this when consolidating billing/residency with Gemini/Llama; keep direct as failover if needed (open question §10.2 of the main spec).

## 5. Azure OpenAI endpoint

- **Chat completions:** `POST https://{AZURE_OPENAI_RESOURCE}.openai.azure.com/openai/deployments/{DEPLOYMENT}/chat/completions?api-version={API_VERSION}` with `api-key: {AZURE_OPENAI_API_KEY}` or Entra ID bearer token. The `{DEPLOYMENT}` name is the Azure-side deployment (often equal to, but not guaranteed to equal, the global model name) — the router maps aliases → deployments from the live deployment list.
- **Embeddings:** `.../openai/deployments/{EMBEDDING_DEPLOYMENT}/embeddings?api-version=...` for `embed.travel` when Azure is the chosen embedding path.
- **Operations:** quotas per deployment/region, content filtering, and private endpoints are managed in the Multi-Cloud Manager repo; this codebase only consumes the endpoint + deployment names.

## 6. Meta AI (Llama) — Vertex / Azure Foundry

- **Vertex Model Garden:** Llama models as partner models via regional Vertex endpoints under GCP IAM (same governance as Claude above).
- **Azure AI Foundry:** serverless or provisioned Meta-Llama deployments (`https://{resource}.services.ai.azure.com/models/chat/completions` style endpoints per current docs), key or Entra auth.
- **Not used:** consumer Meta AI chat surfaces — no public API, never scraped.

## 7. Endpoint summary

| Path | Protocol | Auth | Families | Managed by |
|---|---|---|---|---|
| Manus proxy | OpenAI-compatible | Platform-injected | OpenAI, Google (+Claude if listed) | Manus runtime |
| OpenAI direct | OpenAI-compatible | API key | OpenAI | Owner secrets |
| Anthropic direct | Anthropic Messages | API key | Claude | Owner secrets |
| Vertex AI | AI Platform `:generateContent` / `:rawPredict` | GCP service account | Gemini, Claude (MG), Llama (MG) | Multi-Cloud Manager (GCP) |
| Azure OpenAI | Azure OpenAI REST | API key / Entra ID | GPT deployments, embeddings | Multi-Cloud Manager (Azure) |
| Azure AI Foundry | Foundry chat completions | API key / Entra ID | Llama, Mistral, open models | Multi-Cloud Manager (Azure) |

All paths terminate server-side in the AI router. No key, endpoint secret or deployment name beyond public Azure resource hostnames ever reaches the client.
