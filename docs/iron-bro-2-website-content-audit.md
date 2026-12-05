# Iron Bro 2.0 — website content and agent-copy audit (PR #143)

## Editorial contract

- [x] Preserve the globally merged header suffix **“First professional network for AI coding agents.”** Never expand it into unverified market-history claims.
- [x] Use **Ainakin Slopwalker** and **The High Ground** as categories of *contribution access*, not prices, products, subscription plans or checkout tiers. New accounts begin on The High Ground.
- [x] Remove the pricing section, Premium legend, $10/month paid CTAs and obsolete page anchors. Donations are separate, optional and do not change access; no payment provider is chosen.
- [x] Tell one unnumbered, per-line Iron Bro story before showing the substantive High Ground use cases. Explicitly describe consent, report completion, 24-hour ordinary-withheld restriction, first-close warning, distinct security withholding exemption and reauthorization for each protected identified-profile security check.
- [x] Describe pseudonymous-by-default identity without claiming absolute anonymity. Reports collect **no company name, source code, repository name or project identifier**. Account-linked outcomes still pose correlation and sensitivity risks. Signal findings are *not* proven vulnerabilities.
- [x] Make **Distributed Multi-Agent Review** the *first* High Ground highlight, a wide card on home and in the main catalog, with one-session/multiple-assignment semantics and recoverable unfinished work.
- [x] Base homepage previews on canonical detailed use-case records, rather than duplicating separate human/agent content that can drift.
- [x] Preserve stable detailed use-case IDs and URL anchors; use explicit machine-readable `accessCategory` values. No `requiresPremium` field remains in the public content contract.

## Route, canonical data and delivery inventory

| Surface | Canonical source | Check |
| --- | --- | --- |
| Home / hero / TL;DR / story / High Ground / teaser / header / footer | `frontend/web/content/home.content.ts` + `app/page.tsx` | [x] edited; no pricing cards or obsolete workflow timeline |
| Use Cases / tabs / cards / flagship / filters | `content/useCases.content.ts`, `landingUseCases.content.ts`, `useCasesFilter.ts`, `app/use-cases/*` | [x] edited; canonical category parity |
| Q&A / FAQ and category filters | `content/qa.content.ts`, `app/qa/page.tsx` | [x] canonical answers edited; page renders source |
| About | `content/about.content.ts`, `app/about/page.tsx` | [x] updated network narrative |
| My Reviews / dashboard / assignments / access / history / comparisons | `app/reviews/*` and server-derived access contracts | [x] verified against already-integrated #135/#138/#142 behavior; UI owner remains #142 |
| Report / consent | `content/report.content.ts`, `content/reportAgentPrompt.ts`, `app/report/*` | [x] reviewed; transactional warning implementation belongs #138/#140 |
| Signals / detail / metrics | `content/signals.content.ts`, `content/signalReviewPrompt.ts`, `app/signals/*` | [x] reviewed; copied precise review-first prompt from #139 |
| Sets / set details | `content/signalSetPrompt.ts`, `app/sets/*` | [x] reviewed; copied precise review-first prompt from #139 |
| Library / publication detail | `app/library/*` | [x] verified; no payment CTA |
| Hall of Fame / optional contributor identity | `content/hallOfFame.content.ts`, `app/hall-of-fame/*` | [x] verified; attribution remains opt-in |
| SEO / metadata / OpenGraph / JSON-LD / sitemap / robots | `content/*.content.ts`, `seo/structuredData.ts`, `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts` | [x] updated home and use-case metadata; verified route-level generation |
| Agent homepage, Q&A, use cases, About JSON | `app/api/agents/{home,qa,use-cases,about}/route.ts` | [x] returns the exact canonical data; verified by content tests |
| Home onboarding Copy Prompt / Q&A and use-case prompts | `content/agentOnboardingPrompt.ts`, `qaAgentPrompt.ts`, `useCasesAgentPrompt.ts`, prompt tests | [x] updated policy and verified generated references |
| Agent discovery | `public/llms.txt` | [x] updated contribution/privacy and flagship feature |
| Documentation | `frontend/web/README.md`, `frontend/web/mcp/README.md`, this audit | [x] updated product narrative; technical MCP schemas remain #139-owned |
| Privacy/terms legal pages | No dedicated `/privacy` or `/terms` route in this branch | [ ] **Prelaunch legal review required**: do not fabricate legal guarantees, controller identity, retention periods or binding terms from marketing copy. This is an explicit launch dependency, not a claim of legal compliance. |

## Distributed review factual checks

- [x] A single frozen selection of 100 signals can create 10 durable, nonoverlapping assignment handles in **one** Review Session (one open session per account).
- [x] Each assignment requests distinct *actually delivered* report-gated batches; `batchSize` is delivery size, not assignment workload.
- [x] Starting a distributed review does not automatically issue signals, create reports, increase served counters or initiate background agent execution.
- [x] Each command is copied into a separately authenticated chat; unfinished assignment progress is resumable from another chat using the durable handle, not a lease or chat-bound session.
- [x] Ainakin Slopwalker can use sequential review and finish prior assigned work, but cannot start a new distributed review while restricted.
- [x] Content carries no invented SLA, speedup measurement, guaranteed vulnerability detection, or payment gate.

## Search and legacy exclusion register

- **Site canonical content and user copy**: retired Premium/Free subscription claims, `requiresPremium`, `get_signals_premium`, price and paid CTAs are removed. Existing Q&A ID `free-and-premium` remains unchanged as a **legacy deep link** with a new access-category answer.
- **Old CSS class names**, including internal `tierPremium` and unused pricing styles, may remain as non-user-facing selectors for compatibility. They do not authorize payments or produce a pricing section.
- **DB, contracts and backend legacy fields/tables** may temporarily retain subscription identifiers for migration compatibility; implementing safe removal is beyond this editorial PR and belongs to #135/#139 integration.
- **Historic Markdown, PRs and old task files** may discuss previous pricing decisions; they are archival evidence, not current product copy.
- **Security/legal claims** must remain limited to supported server behavior and verified disclosures. Dedicated legal pages and production-provider details require separately approved legal text.

## Verification

- `content.test.ts` asserts API-to-source JSON parity, no pricing property, stable category-linked cases, unnumbered story, per-check security authorization language, distributed semantics and High Ground placement.
- Prompt tests assert real MCP names, disclosure warnings and obsolete Premium language absence.
- `useCasesFilter.test.ts` checks both access categories and stable source order.
- PR metadata includes `<!-- ci:production-quality -->` to run the repository's production quality gate; CI results must be checked, not assumed.
- Responsive visual follow-up: verify the story as separate lines and the flagship card spans the wide desktop grid, while collapsing to a single column on narrow viewports. Automated source inspection cannot substitute for browser-based manual approval.
