# Incremental enrichment plan — all 177 anti-patterns

This is the canonical **field-by-field execution plan**. Each stage applies to **all 177 source Markdown entries**, not one category at a time. A stage can be completed in multiple commits or PRs if needed; do not mark it complete until all entries meet its criteria.

A command such as **"do stage 3"** means execute that stage against the current `main` catalog, preserving the work of earlier stages. Do not silently start later stages. Follow [KNOWLEDGE-CONTRACT.md](KNOWLEDGE-CONTRACT.md) for field semantics.

## Stage 0 — Inventory & identity (existing baseline)

**Fields:** `id`, `legacyId`, `name`, current short description; candidate status.

**Status:** Complete as an initial inventory, **not** as quality approval.

- [x] 177 distinct category-scoped IDs, files, and legacy discussion identifiers
- [x] 13 category directories
- [ ] Later: independently validate semantic uniqueness (Stage 7)

## Stage 1 — Canonical format and summaries

**Fields:** `id`, `legacyId`, `name`, `summary`, `status`; Markdown title and **Description** (may retain existing short factual wording).

- [x] Convert all 177 source files to one consistent Markdown + YAML frontmatter format
- [x] Preserve the ID, filename, legacy ID, meaning, and original wording unless correction is necessary
- [x] Establish concise, self-contained summaries from the existing discussed candidate descriptions; wording needs editorial review
- [x] Keep `status: candidate` for unreviewed entries
- [x] Check unique IDs and exactly 177 entries by source inventory; machine schema validation is still pending

**Do not** invent consequences, evidence, origins, technology support, or full remediation in this stage.

## Stage 2 — Taxonomy & applicability

**Progress:** Stage 2 applied to all 177 entries. Primary and relevant cross-categories are classified; supported technology facets are recorded, and unknown facets remain absent. See [STAGE-2-REVIEW.md](STAGE-2-REVIEW.md).

**Fields:** `categories`, `applicability.languages`, `frameworks`, `runtimes`, `ecosystems`, `tooling`, `agentEnvironments`.

- [x] Assign review categories for every entry; primary category is determined by the folder
- [x] Record only grounded language/framework/tool applicability; unknown facets intentionally absent
- [x] Use `agnostic` for truly dimension-independent rules
- [x] Omit unknown dimensions; absence **does not** mean agnostic
- [x] Encode framework-specific applicability where explicit; future generated-review filtering is out of scope

**Do not** create duplicate canonical source files to support multiple categories.

## Stage 3 — Problem and impact

**Progress:** Completed substantive descriptions, problems, and plausible consequences for all 177 candidate entries from the previously discussed candidate definitions. Distinction between near-duplicates remains an editorial task for Stage 7; do not claim independent accuracy.

**Fields:** full **Description**, **Problem**, **Consequences**.

- [x] Describe a concrete failure mechanism for every entry
- [x] Specify plausible consequences; avoid unsupported quantitative claims
- [ ] Make the distinction between similar patterns explicit
- [x] Remove generic platitudes without losing actionable, familiar best practices
- [x] Keep explanation independent of a specific stack unless the pattern inherently requires it

## Stage 4 — Detection contract

**Progress:** All 177 candidates now include explicit review signals and a detection procedure, based on our discussion and candidate definitions; none of this constitutes observed audit evidence.

**Fields:** `detectionMethods`; **Detection**.

- [x] Describe inspectable signals and a reproducible review procedure for every entry
- [x] Distinguish confirmed finding, suspicious signal, and not-applicable
- [x] Identify checks requiring external tools, user interviews, or conversational history
- [x] Keep security analyses within authorized review scope
- [x] Avoid false rules such as "any wildcard export is always bad"

## Stage 5 — Fixes & false-positive protections

**Progress:** Completed Remediation and Exceptions for all 177 candidates. Recommendations explain plausible corrective measures and legitimate boundaries; they are not field-tested results.

**Fields:** **Remediation**, **Exceptions**.

- [x] Give proportionate, implementable preferred approaches for every entry
- [x] State meaningful legitimate exceptions and boundary conditions
- [x] Do not impose arbitrary refactoring where measured benefit is absent
- [x] Distinguish remediation from compensating controls and tool suppression

## Stage 6 — Conversation source and basis

**Scope:** Preserve only attributable information from the actual discussion. The goal is **not** to build a contributor tracking or editorial review system.

**Optional fields:** `source` (human or ai), `basis` (theoretical, real-world-observed or literature-derived), and **Conversation context** when a specific example was discussed.

- [x] Check the full inventory of 177 records for reliably attributable context.
- [x] Remove unsupported `origin` labels assigned mechanically in earlier stages.
- [x] Preserve identifiable examples with a short note, without upgrading anecdotes into independently verified incidents.
- [x] Leave source/basis absent for entries without reliable attribution.
- [x] Remove speculative `relatedPatterns` links and defer semantic deduplication.
- [x] Keep corporate affiliation and personal identity outside the catalog.

See [STAGE-6-REVIEW.md](STAGE-6-REVIEW.md).

## Stage 7 — Independent editorial review & deduplication

**Fields:** `status` and editorial decisions.

- [ ] Review every entry for technical accuracy, utility, distinction, applicability, and false positives
- [ ] Merge genuine duplicates with explicit ID aliases or deprecated redirects; never silently reuse IDs
- [ ] Record why controversial patterns were kept, specialized, or deprecated
- [ ] Update status only after actual independent review; do not infer status from field completeness
- [ ] Verify the catalog index and cross-references after edits

## Stage 8 — Generated delivery and feedback contracts (separate implementation)

This stage does **not** add mutable fields to source anti-patterns.

- [ ] Generate compact index (`id`, `name`, `summary`, facets) and full JSON from the same source
- [ ] Generate self-contained category/technology review bundles; top lists can use separate dynamic rankings
- [ ] Specify audit lifecycle: served patterns, checked patterns, detected findings, human decision, remediation state
- [ ] Keep all-time and rolling (10-day, yearly) statistics in a separate data system
- [ ] Prevent exposure-biased rankings and double-submitted audit reports; preserve consent/privacy

## General execution rules

1. Treat the 177 entries as *candidates*, not proven defects. Do not invent evidence, company affiliations, benchmark results, or severity.
2. Increment by **field family across every entry** so the entire catalog progresses uniformly. Four expanded examples from the initial PR are only references.
3. Do not duplicate the complete explanation in YAML: compact metadata in frontmatter; substantive guidance in the Markdown body.
4. Avoid empty placeholders that suggest an unreviewed fact was verified. Use an absent optional field where knowledge is unavailable.
5. Preserve stable IDs and avoid renumbering when moving or merging entries.
6. Every stage should end with a progress report: entries processed, exceptions, unresolved questions, validation results, and exact remaining scope.
7. Do not claim stage completion without checking all 177 files.
