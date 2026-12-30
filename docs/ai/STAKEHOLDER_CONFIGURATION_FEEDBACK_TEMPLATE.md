# Stakeholder reply template — AI provider regions and budget thresholds

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

Use this template to provide decisions for the proposed AI price-verification pilot. Copy the section below into an email or discussion reply and replace each bracketed field. Leave an item marked **TBD** if it needs follow-up. Do not include API keys, access tokens, service-account keys, or other credentials in your reply.

## Copy-and-reply template

**Subject:** AI price-verification pilot — regional and budget decisions — [team / date]

**Respondent:** [name, role, team]

### Vertex AI configuration

- **Primary GCP region:** [region or TBD]
- **Approved failover region(s):** [region(s), or none]
- **Permitted model families in this region:** [Gemini / Claude Model Garden / Llama Model Garden / other]
- **Data-residency or regulatory constraints:** [requirements, or none known]
- **Latency or availability requirements:** [target or TBD]
- **Decision owner / approver:** [name or role]

### Azure configuration

- **Azure OpenAI primary region:** [region or TBD]
- **Approved Azure OpenAI failover region(s):** [region(s), or none]
- **Azure AI Foundry region(s), if used for Llama or other open models:** [region(s) or TBD]
- **Permitted data-processing locations:** [requirements, or none known]
- **Decision owner / approver:** [name or role]

### AI spending and escalation thresholds

Please provide a currency and billing period for each amount. These are proposed controls, not pre-approved limits.

- **T1 fast-tier daily budget:** [amount + currency, or TBD]
- **T2 standard-tier daily budget:** [amount + currency, or TBD]
- **T3 premium-judge daily hard cap:** [amount + currency, or TBD]
- **Alert thresholds:** [default 50% / 80% / 100%, or preferred thresholds]
- **Booking value that triggers T3 review:** [amount + currency, or TBD]
- **Per-search or per-booking AI spend ceiling:** [amount + currency, or TBD]
- **Budget reset period and timezone:** [daily/monthly; timezone]
- **Who receives budget alerts and may activate a kill switch?:** [team/role]

### Failover and operating preferences

- **Allow cross-cloud failover between GCP and Azure:** [yes / no / only under these conditions]
- **Allow direct OpenAI or Anthropic API paths as failover:** [yes / no / conditions]
- **If all AI paths are unavailable, show provider-labelled offers using deterministic checks:** [yes / no / discuss]
- **Should AI remain in shadow mode until a named approver signs off?:** [yes / no; approver]
- **Additional requirements or concerns:** [comments]

### Decision summary

- **Approved to configure for pilot:** [yes / no / pending]
- **Conditions before pilot:** [items]
- **Next review date:** [date]

## How to respond

The team will use stakeholder input to configure region allow-lists, cross-cloud failover, daily tier budgets, alert recipients, and the premium-review threshold before the pilot. The rollout remains staged: 50 real searches per model alias, shadow mode against provider ground truth, then flagged enablement by city and provider. If AI is unavailable, provider-sourced prices remain available with source labels; AI does not determine the amount charged.

See [Multi-Model AI Layer](MULTI_MODEL_AI_LAYER.md) for the design and [Provider Endpoints](PROVIDER_ENDPOINTS.md) for supported access paths.
