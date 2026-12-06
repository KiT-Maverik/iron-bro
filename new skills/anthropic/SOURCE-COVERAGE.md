# Anthropic Skills source coverage

- Repository: [anthropics/skills](https://github.com/anthropics/skills)
- Default branch: `main`; **actual analyzed commit**: `c82f95bc9d46711013adb11f692bcd915f559ce0`
- Snapshot observed: 2026-12-06; inventory and substantive review: 2026-12-06.
- Retrieved recursive pinned Git tree: **566 entries**, **20 `SKILL.md` files** (19 in `skills/`, one in `template/`), **18 per-skill `LICENSE.txt` files**. Inventory was not truncated.
- Every `SKILL.md` was opened at the pinned SHA and screened for extractable defects; engineering-heavy skills were followed into relevant references. The very large `claude-api` entry was reviewed by sections and task-linked references, not asserted to have received a line-by-line legal/code audit.

## Skill-by-skill disposition

| Pinned skill entry | Classification | Reason |
| --- | --- | --- |
| `skills/academy-guide/SKILL.md` | context-only | Claude Academy navigation and resource catalog; no inspectable code defect |
| `skills/algorithmic-art/SKILL.md` | out-of-scope | Creative p5.js artifact generation; task-specific art how-to |
| `skills/brand-guidelines/SKILL.md` | out-of-scope | Brand palette and typography reference, not an engineering problem |
| `skills/canvas-design/SKILL.md` | out-of-scope | Static canvas art creation and visual craft instructions |
| `skills/claude-api/SKILL.md` | signal-producing | Agent harness, tool execution, lifecycle and prompt-caching failure mechanisms |
| `skills/discernment-nudge/SKILL.md` | context-only | Advice for user critical thinking, not a code/agent implementation defect |
| `skills/doc-coauthoring/SKILL.md` | signal-producing | Fresh-reader validation of incomplete technical documents |
| `skills/docx/SKILL.md` | out-of-scope | Word document authoring and format-specific workarounds |
| `skills/frontend-design/SKILL.md` | context-only | Aesthetic guidance; insufficient standalone evidence for an engineering defect |
| `skills/internal-comms/SKILL.md` | out-of-scope | Corporate communications templates |
| `skills/mcp-builder/SKILL.md` | signal-producing | MCP contract, paging, security and server lifecycle issues |
| `skills/pdf/SKILL.md` | out-of-scope | PDF document processing procedures |
| `skills/pptx/SKILL.md` | out-of-scope | Presentation authoring and Office package-specific pitfalls |
| `skills/skill-creator/SKILL.md` | signal-producing | Agent skill loading and quality evaluation failure mechanisms |
| `skills/slack-gif-creator/SKILL.md` | out-of-scope | Animated GIF authoring workflow |
| `skills/theme-factory/SKILL.md` | out-of-scope | Presentation/document visual theme templates |
| `skills/web-artifacts-builder/SKILL.md` | context-only | Building HTML artifacts, no new distinct defect beyond general QA |
| `skills/webapp-testing/SKILL.md` | signal-producing | Observed DOM versus guessed selectors in automation |
| `skills/xlsx/SKILL.md` | out-of-scope | Spreadsheet calculation and editing instructions |
| `template/SKILL.md` | context-only | Minimal starter skeleton; no substantive engineering problem |

## Supporting files actually opened

- `skills/skill-creator/references/schemas.md` (evaluation structures)
- `skills/mcp-builder/reference/mcp_best_practices.md` (pagination, descriptions, annotations, validation)
- `skills/mcp-builder/reference/node_mcp_server_v2.md` (per-request server lifecycle, schema output, rendering)
- `skills/mcp-builder/reference/evaluation.md` (read-only evaluation methodology)
- `skills/claude-api/shared/agent-design.md` (tool approval boundary and context strategy)
- `skills/claude-api/shared/tool-use-concepts.md` (stop reasons and streaming validation)
- `skills/claude-api/shared/prompt-caching.md` (prefix stability)
- `skills/claude-api/shared/harness-audit.md` (agent loop inventory and state issues)
- `skills/claude-api/shared/evals/eval-audit.md`, `skills/claude-api/shared/evals/build-eval.md` (evaluation context)
- `skills/claude-api/shared/prompt-audit.md`, `skills/claude-api/shared/cost-optimization.md`, `skills/claude-api/shared/latency-optimization.md` (audit and measurement context)
- `skills/claude-api/shared/managed-agents-tools.md`, `skills/claude-api/shared/managed-agents-memory.md`, `skills/claude-api/shared/managed-agents-webhooks.md` (supporting agent lifecycle context)
- `skills/webapp-testing/examples/element_discovery.py` was **not** inspected directly; it is cited as a linked optional example, not as independent evidence.
- Root `README.md`, `spec/agent-skills-spec.md`, `THIRD_PARTY_NOTICES.md` and all 18 per-skill license texts.

## Licensing caveats

The 18 skills with a local `LICENSE.txt` use **Apache License 2.0**, not MIT. `skills/doc-coauthoring/SKILL.md` and `template/SKILL.md` have **no adjacent license file** at this snapshot, and there is no assumption that the same per-skill grant automatically covers them. The root third-party notices include additional component-specific terms, especially for bundled assets and dependencies. We did not copy upstream skill texts, scripts, fonts, or templates into the candidate PR. Source bibliography consists of version-pinned hyperlinks; doc-coauthoring attribution is retained as a link without a licensing conclusion.

## Coverage limits

This is a **skill-entry inventory**, not a claim that every one of the 566 tree entries or every language-specific Claude SDK reference was read. Resource files were sampled according to extractable engineering signals. Media, font, XML schema, library bundles and document-authoring scripts were excluded as unrelated to source-backed code/agent defect extraction. All 20 skill entries were accessible; none were silently skipped. Cross-source and published-catalog deduplication is explicitly deferred to the integration reviewer.
