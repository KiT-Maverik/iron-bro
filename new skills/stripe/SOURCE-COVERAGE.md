# Stripe AI: pinned source coverage

Repository: https://github.com/stripe/ai. Inspected `main` at `6a71a48307fbae89b1b8dc414c2e040a9e633606` (2026-12-06), **not moving HEAD**. The GitHub recursive tree is complete (`truncated: false`) with 526 entries.

The repository contains **77** `SKILL.md` paths: 11 unique canonical files in `skills/<name>/SKILL.md` and 66 **byte-identical** copies for provider integrations. Blob SHA equality was checked for all 66 mirrored paths. The six mirrored locations for every canonical skill are `providers/{agent-plugins,antigravity,claude,cursor,gemini,grok}/plugin/skills/<name>/SKILL.md`. These 66 files are explicitly inventoried and excluded from independent candidate counts as identical content. The canonical `skills/` tree also includes 30 Markdown reference files and its README.

## Every unique skill and all corresponding provider copies

The disposition of each row applies to its canonical `skills/<name>/SKILL.md` and the six same-SHA provider copies named above. No canonical skill was inaccessible.

| Skill | Outcome | Candidates citing it | Rationale |
| --- | --- | ---: | --- |
| `connect-recommend` | signal-producing | 4 | Connect charge ownership, fees and transfer recovery |
| `connect-required-verification-information` | context-only | 0 | Connected-account verification and onboarding reference; no distinct implementation defect extracted |
| `metronome` | signal-producing | 6 | Usage event identity, contract routing, invoicing, money units, reconciliation and timing |
| `stripe-apps` | signal-producing | 2 | Webhook authenticity and multi-merchant request routing |
| `stripe-best-practices` | signal-producing | 12 | Security, Checkout, Billing, Connect and Tax implementation risks |
| `stripe-bfcm-dashboard` | ignored | 0 | Sales dashboard/report-generation workflow, not a general code defect |
| `stripe-directory` | signal-producing | 2 | Untrusted discovery results must not control tools or approvals |
| `stripe-docs` | ignored | 0 | CLI documentation lookup, not a detectable project problem |
| `stripe-implementation-planner` | context-only | 0 | Product selection and requirements planning; no standalone defect here |
| `stripe-pay` | signal-producing | 1 | Explicit authorization and execution-state handling for financial actions |
| `stripe-projects` | ignored | 0 | Resource provisioning/how-to; no independent code problem beyond other extracted risks |

## References inspected for candidate evidence

- [`skills/stripe-best-practices/references/security.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/stripe-best-practices/references/security.md)
- [`skills/stripe-best-practices/references/payments.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/stripe-best-practices/references/payments.md)
- [`skills/stripe-best-practices/references/billing.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/stripe-best-practices/references/billing.md)
- [`skills/stripe-best-practices/references/connect.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/stripe-best-practices/references/connect.md)
- [`skills/stripe-best-practices/references/tax.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/stripe-best-practices/references/tax.md)
- [`skills/stripe-apps/references/authentication.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/stripe-apps/references/authentication.md)
- [`skills/stripe-apps/references/backend.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/stripe-apps/references/backend.md)
- [`skills/stripe-apps/references/webhooks.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/stripe-apps/references/webhooks.md)
- [`skills/connect-recommend/references/charge-patterns.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/connect-recommend/references/charge-patterns.md)
- [`skills/connect-recommend/references/account-types.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/connect-recommend/references/account-types.md)
- [`skills/connect-recommend/references/compatibility-matrix.md`](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/skills/connect-recommend/references/compatibility-matrix.md)

The other 19 canonical reference Markdown files were **inventoried by tree path but not individually read in full**; they are not claimed as reviewed evidence. The skills for Connect recommendation, Metronome, payment, Directory and planning were read from their own version-pinned `SKILL.md` files; links to externally hosted Metronome skill instructions were **not** followed and are not represented as independent cited originals.

## Licensing and boundary

The root [LICENSE](https://github.com/stripe/ai/blob/6a71a48307fbae89b1b8dc414c2e040a9e633606/LICENSE) is MIT (Stripe 2024–2025); `providers/gemini/plugin/LICENSE` is MIT. No additional LICENSE path exists in this pinned tree. Licensing of external documents and linked Metronome-hosted skills is **not established** by Stripe's repository license. All candidate wording is independently authored; no upstream skill/source tree is committed. Non-skill plugin metadata, test fixtures and README-only tool instructions were not treated as additional signal sources.
