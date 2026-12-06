# OpenAI Skills source coverage

Source: [openai/skills](https://github.com/openai/skills), `main` pinned to `49f948faa9258a0c61caceaf225e179651397431`, inspected 2026-12-06. This is a historical snapshot: its pinned README explicitly says the repository is deprecated and points at `openai/plugins` for current examples. No moving-HEAD content was substituted.

## Inventory and scope

- Verified full recursive Git tree: 1030 entries (783 blobs); 44 `SKILL.md` entry points (39 curated, 5 system), 44 per-skill license files, 437 files under `references/`.
- Read all 44 `SKILL.md` files. Inspected 8 selected supporting reference documents directly; they are listed below. The remaining documentation/scripts/assets were inventoried by path, not claimed as read or fully reviewed. No SKILL.md was inaccessible.
- 31 Apache-2.0; 8 Figma Developer Terms; 4 MIT-style (Notion copyright); 1 MIT (Vercel). License classifications come from the individual directory license texts, not a presumed repository-wide license. Playwright and Playwright Interactive also carry asset notices; Figma materials carry provider-specific terms. Independent descriptions and versioned links only: no upstream code or prose copied into the PR.
- Scope of candidate analysis: agent workflows, MCP app correctness, browser automation, CLI integrations, CI triage, risk ownership and deployment behavior. Product-usage-only skills were excluded from candidate creation.

## Every SKILL.md

| Entry point at pinned SHA | Result | Directory license | Reason / produced candidates |
| --- | --- | --- | --- |
| `skills/.curated/aspnet-core/SKILL.md` | Evaluated; excluded | Apache-2.0 | Framework navigation/reference guide; no narrow failure selected from versioned implementation notes. |
| `skills/.curated/chatgpt-apps/SKILL.md` | Candidate source | Apache-2.0 | 3 candidate(s): `critical-widget-state-exists-only-in-client-memory`, `side-effecting-agent-tools-are-not-retry-safe`, `mcp-tool-metadata-misrepresents-side-effects` |
| `skills/.curated/cli-creator/SKILL.md` | Candidate source | Apache-2.0 | 3 candidate(s): `cli-exposes-credentials-in-arguments-logs-or-fixtures`, `cli-json-contract-breaks-on-error-paths`, `installed-cli-depends-on-source-repository-directory` |
| `skills/.curated/cloudflare-deploy/SKILL.md` | Evaluated; excluded | Apache-2.0 | Cloudflare product selector with 307 nested reference files; top-level skill examined, product-specific corpus not exhaustively mined (coverage limitation). |
| `skills/.curated/define-goal/SKILL.md` | Evaluated; excluded | Apache-2.0 | Goal-formulation workflow, not a detectable code defect. |
| `skills/.curated/figma-code-connect-components/SKILL.md` | Evaluated; excluded | Figma Developer Terms | Design-to-code mapping operation; vendor-specific API procedure, not a standalone detected failure. |
| `skills/.curated/figma-create-design-system-rules/SKILL.md` | Evaluated; excluded | Figma Developer Terms | Rules authoring workflow; vendor material and no independent project defect selected. |
| `skills/.curated/figma-create-new-file/SKILL.md` | Evaluated; excluded | Figma Developer Terms | Figma product file-creation instructions only. |
| `skills/.curated/figma-generate-design/SKILL.md` | Evaluated; excluded | Figma Developer Terms | Screen creation workflow and tokens, not a generally evidenced code failure. |
| `skills/.curated/figma-generate-library/SKILL.md` | Evaluated; excluded | Figma Developer Terms | Design library authoring workflow, no independently reproducible issue selected. |
| `skills/.curated/figma-implement-design/SKILL.md` | Evaluated; excluded | Figma Developer Terms | Figma implementation procedure and design parity checks; no new distinct issue selected. |
| `skills/.curated/figma-use/SKILL.md` | Evaluated; excluded | Figma Developer Terms | Figma plugin API runtime instructions, version/tool-specific; operational detail rather than catalog signal. |
| `skills/.curated/figma/SKILL.md` | Evaluated; excluded | Figma Developer Terms | Figma context retrieval and tool use; product operation. |
| `skills/.curated/gh-address-comments/SKILL.md` | Evaluated; excluded | Apache-2.0 | PR review-comment workflow; not an independent code failure. |
| `skills/.curated/gh-fix-ci/SKILL.md` | Candidate source | Apache-2.0 | 1 candidate(s): `ci-fix-proposed-without-failing-job-evidence` |
| `skills/.curated/hatch-pet/SKILL.md` | Evaluated; excluded | Apache-2.0 | Sprite and image asset generation/QA; out of code/agent engineering scope. |
| `skills/.curated/jupyter-notebook/SKILL.md` | Evaluated; excluded | Apache-2.0 | Notebook scaffold/format process, no specific separate defect selected. |
| `skills/.curated/linear/SKILL.md` | Evaluated; excluded | Apache-2.0 | Ticket-management connector instructions, out of scope. |
| `skills/.curated/migrate-to-codex/SKILL.md` | Candidate source | Apache-2.0 | 1 candidate(s): `agent-platform-migration-silently-drops-behavior` |
| `skills/.curated/netlify-deploy/SKILL.md` | Evaluated; excluded | Apache-2.0 | Platform authentication/deployment walkthrough; generic deployment concerns overlap a narrower Render-backed candidate. |
| `skills/.curated/notion-knowledge-capture/SKILL.md` | Evaluated; excluded | MIT-style (Notion copyright) | Knowledge-base writing workflow, out of scope. |
| `skills/.curated/notion-meeting-intelligence/SKILL.md` | Evaluated; excluded | MIT-style (Notion copyright) | Meeting-preparation workflow, out of scope. |
| `skills/.curated/notion-research-documentation/SKILL.md` | Evaluated; excluded | MIT-style (Notion copyright) | Notion research/document synthesis, out of scope. |
| `skills/.curated/notion-spec-to-implementation/SKILL.md` | Evaluated; excluded | MIT-style (Notion copyright) | Project/task planning operations, not independently detectible code failure. |
| `skills/.curated/openai-docs/SKILL.md` | Evaluated; excluded | Apache-2.0 | Official documentation discovery/navigation, not a code defect. |
| `skills/.curated/pdf/SKILL.md` | Evaluated; excluded | Apache-2.0 | Document/PDF generation QA, outside code signals scope. |
| `skills/.curated/playwright-interactive/SKILL.md` | Candidate source | Apache-2.0 | 1 candidate(s): `browser-qa-signoff-skips-visible-state-coverage` |
| `skills/.curated/playwright/SKILL.md` | Candidate source | Apache-2.0 | 1 candidate(s): `browser-agent-acts-on-stale-element-snapshot` |
| `skills/.curated/render-deploy/SKILL.md` | Candidate source | Apache-2.0 | 1 candidate(s): `deployment-binds-loopback-instead-of-platform-interface` |
| `skills/.curated/screenshot/SKILL.md` | Evaluated; excluded | Apache-2.0 | OS screenshot capture workflow, outside code signal scope. |
| `skills/.curated/security-best-practices/SKILL.md` | Evaluated; excluded | Apache-2.0 | Review methodology plus 10 language/framework guides; top-level evaluated, detailed vulnerability guidance not mined as standalone signals (coverage limitation). |
| `skills/.curated/security-ownership-map/SKILL.md` | Candidate source | Apache-2.0 | 1 candidate(s): `sensitive-code-has-no-current-knowledgeable-owner` |
| `skills/.curated/security-threat-model/SKILL.md` | Candidate source | Apache-2.0 | 1 candidate(s): `security-threat-model-omits-runtime-trust-boundary` |
| `skills/.curated/sentry/SKILL.md` | Evaluated; excluded | Apache-2.0 | Observability service query workflow, not a code defect. |
| `skills/.curated/speech/SKILL.md` | Evaluated; excluded | Apache-2.0 | Speech generation operations, out of scope. |
| `skills/.curated/transcribe/SKILL.md` | Evaluated; excluded | Apache-2.0 | Audio transcription workflow, out of scope. |
| `skills/.curated/vercel-deploy/SKILL.md` | Evaluated; excluded | MIT (Vercel) | Deploy preview and auth operations; platform-specific, not distinct from selected deployment failure. |
| `skills/.curated/winui-app/SKILL.md` | Evaluated; excluded | Apache-2.0 | Framework-specific build/setup and app development guidance; not a distinct failure extracted. |
| `skills/.curated/yeet/SKILL.md` | Evaluated; excluded | Apache-2.0 | Git/PR publication workflow, not a code defect. |
| `skills/.system/imagegen/SKILL.md` | Evaluated; excluded | Apache-2.0 | Raster-image generation workflow, out of scope. |
| `skills/.system/openai-docs/SKILL.md` | Evaluated; excluded | Apache-2.0 | Official documentation discovery/navigation, not a code defect. |
| `skills/.system/plugin-creator/SKILL.md` | Evaluated; excluded | Apache-2.0 | Plugin scaffolding/interface workflow, not an independent defect. |
| `skills/.system/skill-creator/SKILL.md` | Candidate source | Apache-2.0 | 1 candidate(s): `overbroad-skill-trigger-routes-unrelated-tasks` |
| `skills/.system/skill-installer/SKILL.md` | Evaluated; excluded | Apache-2.0 | Skill installation/source checkout workflow, out of scope. |

## Reference files actually examined

- [`skills/.curated/cli-creator/references/agent-cli-patterns.md`](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/cli-creator/references/agent-cli-patterns.md)
- [`skills/.curated/playwright/references/workflows.md`](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright/references/workflows.md)
- [`skills/.curated/chatgpt-apps/references/interactive-state-sync-patterns.md`](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/chatgpt-apps/references/interactive-state-sync-patterns.md)
- [`skills/.curated/chatgpt-apps/references/repo-contract-and-validation.md`](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/chatgpt-apps/references/repo-contract-and-validation.md)
- [`skills/.curated/render-deploy/references/post-deploy-checks.md`](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/render-deploy/references/post-deploy-checks.md)
- [`skills/.curated/render-deploy/references/error-patterns.md`](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/render-deploy/references/error-patterns.md)
- [`skills/.curated/security-threat-model/references/security-controls-and-assets.md`](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-threat-model/references/security-controls-and-assets.md)
- [`skills/.curated/migrate-to-codex/references/differences.md`](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/migrate-to-codex/references/differences.md)

## Explicit limits

`cloudflare-deploy` alone contains 307 reference files (service API/configuration/gotcha/pattern descriptions), many unrelated to the engineering focus. They were indexed, not individually consumed or mined for defects. The 10 language/framework security reference guides and other unselected long vendor guides were also not exhaustively mined. Those sources can yield additional grounded signals in a later scoped pass; candidate count does not claim complete semantic extraction of all 437 reference files. This stage deliberately does not compare against published Iron Bro signals or other source PRs.
