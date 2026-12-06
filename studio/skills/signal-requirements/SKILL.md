---
name: signal-requirements
description: Canonical Iron Bro requirements for a standalone engineering-problem investigation signal, its metadata, recommendations, attribution, and independent copyright-safe wording. Apply when authoring, reviewing, or revising any signal.
---

# Iron Bro Signal Requirements

**Version:** 1.0 (2026-12-06)
**Scope:** Every Iron Bro signal, regardless of origin (book, article, skill, human report, AI). The requirements describe the **signal itself**, not how to deduplicate, import, rank, approve, report, or fix code. Lifecycle operations belong to `../working-with-signals/SKILL.md`.

## Fundamental contract

**One signal is a self-contained instruction for investigating whether one specific engineering problem exists in a target codebase.** It encodes a *hypothesis and its attributes*; it is not a finding of fact, a severity/rating decision, an instruction to automatically modify code, or a prompt for a second repair agent.

Given only the signal and access to a project's evidence, a capable coding agent must be able to:
1. Recognize what engineering problem is hypothesized and where to investigate.
2. Determine whether the hypothesis is applicable in the project's actual context, including acceptable exceptions.
3. Collect and evaluate concrete evidence about the suspected problem without declaring it true in advance.
4. Understand the mechanism and the conditional consequences of leaving the problem unaddressed.
5. Explain a potential finding to a human in intelligible, project-specific terms and discuss reasonable directions for addressing it.

The agent's **actual verdict, severity, confidence, priority, user's decision, and any implementation plan are produced later in the project context**, not prewritten inside a generic signal.

## Content requirements

### SR-001 — An identifiable engineering problem
Describe an observable engineering failure mode, design weakness, or credible risk mechanism. Not simply a topic, convention, stylistic preference, tool tutorial, or inverted slogan ("always use X"). Say what goes wrong, under what circumstances, and why it may matter. A candidate may be uncommon or have uncertain practical value; do not reject it merely for perceived triviality. Real-world usefulness is evaluated through reviews and Iron Bro statistics, **not by a "meaningful review value" requirement**.

### SR-002 — Exactly one problem
One independently investigable problem per signal. Different symptoms of one underlying mechanism may be mentioned as evidence, but do not combine unrelated problems. Separating or combining *catalog entries* on semantic-duplicate grounds is a workflow decision, not a condition about a single record's popularity or uniqueness.

### SR-003 — A descriptive, stable title and slug
`name` must clearly identify **the problematic condition**, not an abstract topic or a proposed solution. `slug` is stable, descriptive, lowercase kebab-case. Example: "Test Expectations Derived from Actual Output" is informative; "Unit Testing" and "Improve Test Quality" are not. Do not invent DB UUIDs or generated category-number codes.

### SR-004 — Self-contained investigative context
All information needed to understand and investigate the engineering problem is present **inside the signal**. Do not require another signal, book chapter, original skill, linked article, prior conversation, secret project-specific convention, or external repair prompt. Sources support provenance and optional deeper reading; they never replace the essential instructions.

### SR-005 — Contextual applicability and allowed alternatives
Explain the conditions under which the problem could apply (relevant architecture, runtime, configuration, code path, scale, trust boundary, environment, etc.). Explain when it does **not** apply or when the same pattern is valid: tradeoffs, deliberate design choices, mitigations, accepted constraints and legitimate alternatives. No automatic condemnation based on a technology name or syntax fragment alone.

### SR-006 — A reproducible approach to investigation
`detection` identifies realistic investigation targets, evidence to seek, and enough steps or discriminators for the agent to distinguish actual manifestations from lookalikes. Where appropriate, say how to verify the hypothesis with tests, traces, data flow or configuration. Detection **does not claim the problem is already present**, nor prescribe the final report status; the reviewing agent reaches a conclusion separately.

### SR-007 — Causally explained consequences of leaving the problem unresolved
The purpose of `consequences` is to answer **"What could happen if this engineering problem is present in the project and we leave it as it is?"** Describe the *specific negative outcomes and their causal mechanisms* (for example, more integration defects, longer agent execution, unnecessary token expenditure, poorer reliability or maintainability). State the relevant conditions and who or what is affected; distinguish plausible risks from observed project-specific evidence and avoid invented numbers, inevitable outcomes or universal severity. Give the investigating agent enough concrete information to explain to a human **why the confirmed issue may deserve attention**, in the context of that project's actual findings.

`consequences` should **not** be a list of promised benefits from fixing the problem, a guaranteed ROI estimate, a preselected severity/priority, or a request to implement a solution. A reviewing agent can explain the *potential benefit of addressing the issue* by reasoning from the avoided consequences and the actual project context. **No separate `expectedBenefits` field is required.**

### SR-008 — Recommendations, not an implementation assignment
The canonical persisted/API/MCP field is **`recommendations`** (plural), renamed from historical `remediation` in merged PR #179. Its content means **recommendations**: reasonable engineering approaches, principles, mitigating options and important tradeoffs. It is **not** a detailed code-editing plan, step-by-step implementation prompt for a subsequent agent, mandatory refactor specification or predetermined solution. Exact changes, sequencing, acceptance tests and scope are chosen **later**, after investigating the real project's context. Describe solutions at the right level to explain the issue and its possible resolution, without overprescribing any specific system rewrite.

**Current schema:** PR #179 is merged into `develop`; all new or edited signals MUST use `recommendations:` (plural). Historical `remediation` is allowed only as an old trusted-catalog seed input normalized by its importer, or as a literal old-column name in migration/rollback SQL. Never introduce the legacy key in new candidates, API/MCP payloads, fixtures or authoring contracts; rename stale candidate keys during integration. Preserve the substantive text when performing the structural rename.

### SR-009 — Complete communication context for a human
Use clear technical explanations of the problem, evidence criteria, relevant context, possible effects and directions for action, so the reviewing agent can communicate a finding coherently to a non-author of the signal. No preset reporting script or generic verdict is required. The agent supplies project-specific locations, proof, impact, uncertainty and options at report time; the signal supplies the knowledge needed to do so.

### SR-010 — Sufficient detail without padding
**Do not economize tokens at the expense of usability.** Prohibit one-line placeholder `detection`, `consequences`, `exceptions` or `recommendations` that are content-free (e.g. "check best practices", "may cause bugs", "refactor appropriately"). Each field must say something **substantive and distinct**, to the extent the problem requires. Equally, do not mandate a minimum token/character count, expand ideas for volume, repeat text across fields or dump original sources. Complexity determines length; standalone usefulness is the test.

### SR-011 — Correct structured classification and attribution
Use the actual Iron Bro contract: one `category` from `SignalCategoryCode`; one or more valid independent `areas` from `signalAreaValues` (`cross-cutting` must appear alone); and accurate `architectureStyles`, `languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments`. Empty facets express *no verified restriction*, not a claim of universal scope; use `agnostic` only when justified, never mixed with concrete options. Keep `source` and `reporter` truthful: a cited author is not automatically a reporter. Preserve DB-owned ID/index fields as DB-owned.

### SR-012 — Accurate, traceable sources without reproducing protected text
Engineering ideas, methods and problems can often be described independently of a source's protected **expression**. Develop an **original explanation**, based on understanding of the engineering principle; do not translate, closely paraphrase, reconstruct, or copy extensive passages, examples, illustrations, prose structure or distinctive original expression from a source into the signal. Merely changing words in a copied passage is not enough.

- **Default: no verbatim quotation** inside a signal. A short quotation is an *exception*, not a requirement: only if actually necessary, rights/licence and jurisdiction permit it, and attribution plus applicable notices are handled. Do not assume an arbitrary word limit guarantees legality, or that a citation substitutes for permission.
- A source article/online skill should have a real record in `supportingPublications`, referenced via a typed **publication slug**. For GitHub skills, cite the **exact file at a pinned commit**, not a moving `main` link where feasible.
- A book is recorded as type `book` and can be referenced by its publication slug. For book-derived signals, identify the specific **chapter or section** in verifiable provenance/editorial metadata when available, rather than pretending an invented chapter field already exists on the published schema. Do not invent chapter numbers or claim a chapter was read when it wasn't.
- Source provenance supports the interpretation; it does not make the original author a reporter, imply endorsement, or establish that the signal is universally true. Keep the signal self-contained even if the source becomes unavailable.
- Verify ownership, copyright notice and applicable per-file licence before copying material elsewhere. *Using an idea and linking its source* differs from *redistributing a source file*.

For principle reference: WIPO (https://www.wipo.int/en/web/copyright/protection), US Copyright Office (https://www.copyright.gov/help/faq/faq-general.html). This is an editorial policy, not a jurisdiction-independent claim that every derivative text use is permitted.

### SR-013 — Durable, context-independent signal text
All human-readable fields must remain understandable when a signal is delivered **in isolation**, and remain reasonably stable as related catalog records change. Never insert another signal's database UUID, display code (e.g. `TST-001`), mutable ID, current catalog index, or an instruction to consult an unstably named signal inside signal prose. Avoid internal work notes, unsupported transient version assertions, "as above" and references that will go stale. Canonical source references belong in structured publication metadata, not as substitute instructions embedded in prose.

### SR-014 — Clean, legible machine-deliverable prose
Write concise, grammatically sound technical prose without accidental raw Markdown artifacts (`**`, backticks used as decoration, orphaned fences, stray escape characters), unsupported superlatives, repetitive boilerplate or bloated context. Keep meaningful code syntax when needed for precision, but do not add markup that pollutes a plain-text MCP-rendered signal. Distinguish the signal fields instead of restating the summary across all of them.

## Field semantics (reference)

| Field | What the agent needs from it |
| --- | --- |
| `name`, `slug` | Recognize the hypothesis and reference it reliably |
| `summary` | Quickly understand the potential problem |
| `description` (optional) | Distinct clarifying context only, not a duplicate summary |
| `problem` | Understand the failure mechanism and relevant boundary |
| `detection` | Decide where/how to investigate and corroborate evidence |
| `exceptions` | Check non-applicability, safe alternatives and false positives |
| `consequences` | Explain what may happen if a confirmed problem remains unresolved, and why avoiding those consequences matters |
| `recommendations` | Understand possible **recommendations**, not an execution plan |
| `category`, `areas`, technology facets | Classify and route the investigation in the right environment |
| `supportingPublications` | Trace the source; never replace standalone content |
| `source`, `reporter` | Honest editorial provenance; not an outcome verdict |

A source may support a candidate worth cataloging even if its eventual statistics are poor. **Impact statistics, reviewer feedback, deduplication, publication registration, and deletion are lifecycle operations**, not content quality requirements. See `../working-with-signals/SKILL.md`.

## Practical acceptance test

Give the signal alone (without original sources or surrounding conversation) to a reviewing agent. Ask: "What issue is hypothesized? What project conditions make it relevant or acceptable? What exact evidence would you look for? If confirmed and left unresolved, what specific consequences might follow, and why would the user care? What could you explain to the user and what kinds of recommendations might be appropriate?" If the signal lacks information for these answers, **revise the content, not simply increase length**.

Structural typing/validation is a separate necessary check: `PublishedSignalSeed`, `SignalAuthoring_Schema`, `PublicationSeed_Schema` and the latest taxonomy constraints are authoritative for actual field shapes. AI/editorial review assesses substantive completeness; it is not an infallible claim of usefulness, severity or future performance.
