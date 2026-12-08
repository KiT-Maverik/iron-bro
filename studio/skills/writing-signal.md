---
name: writing-signal
description: Source-extraction compatibility entrypoint for creating and reviewing independent Iron Bro signal candidates; follows the canonical signal requirements and working-with-signals lifecycle instructions.
---

# Writing an Iron Bro signal (source-extraction entry point)

**For external-source intake, bibliographic records, GitHub HEAD tracking and copyright:** read `./processing-external-sources.md`.

**Canonical content requirements:** read `./signal-requirements.md` in full.

**Lifecycle instructions (create / revise / deduplicate / delete):** read `./working-with-signals.md`.

This existing entrypoint is preserved because active source-extraction child PRs #162–#177 reference it. **Do not use earlier copies of this file as an alternative content standard.** The canonical requirements take precedence when earlier wording conflicts. In particular:

- A signal is a **self-contained hypothesis investigation instruction**, not an assertion that a problem is present, a severity verdict, a user-facing finding template or a repair-agent prompt.
- PR #179 is merged: the canonical DB/API/MCP field is **`recommendations` (plural)**, replacing `remediation`. All new or revised candidates MUST use `recommendations:`. Rename old `remediation:` keys before integrating the source PR without needlessly rewriting their substantive text. Historical catalog seeds are handled by the trusted importer bridge. Write contextual recommendations and tradeoffs, never a prescriptive implementation plan.
- A candidate is not rejected merely because an author thinks it has little "meaningful review value". Observed usefulness is assessed by feedback/statistics after real reviews.
- Deduplication does **not** belong in the signal requirements. Source agents check only duplicates in their own extraction; integration reviewers own cross-source and existing-catalog dedup.
- Preserve independent expression: original source's idea may be discussed, but avoid verbatim quotations by default and never copy/translate/closely paraphrase long passages. Keep pinned source links and book chapter provenance when available.
- Fill each field with **enough specific information to be actionable**, without arbitrary word quotas or repetitive padding. Agent must be able to investigate applicability, evidence, risks, acceptable exceptions and explain possible recommendations to the human.

**Local DB Curator (#159):** the existing typed `PublishedSignalSeed` candidates do **not** need to be rewritten as JSON in place. The curator accepts strict JSON operations in a Git-ignored local queue, not `.ts` files. The sequential integration reviewer is responsible for approved candidate-to-queue conversion after deduplication, including separate publication and signal-set relations. Read [`new skills/DB-CURATOR-HANDOFF.md` in the temporary source integration PR #160](https://github.com/KiT-Maverik/iron-bro/blob/feat/matt-pocock-skill-candidates/new%20skills/DB-CURATOR-HANDOFF.md). Do not put unreviewed candidates directly in the live queue.

## Source extraction checklist

1. Read the assigned PR and the exact pinned upstream source/linked materials. Record source coverage, licensing, analyzed SHA, and both default-branch HEAD snapshots (start/completion) truthfully; follow the external-source skill.
2. Identify independently investigable engineering problems; discard pure how-to instructions without an engineering problem. The number of candidates is not a goal.
3. Create one `PublishedSignalSeed`-typed TypeScript file per candidate with valid category/areas and all applicable technology facets. Add separately typed `PublicationSeed` records with version-pinned source URLs. For books, preserve chapter/section provenance in staging metadata.
4. Write standalone signal fields per the canonical requirements. Keep source provenance outside signal prose; never embed mutable IDs of other signals. For a verified company/employee-associated source, draft company-set memberships for derived candidates; for an independently influential author, propose a separate unregistered Legends set backed by evidence. Follow `processing-external-sources` section 5.
5. Review every candidate for content completeness, source fidelity, independent language and valid typing. Run available checks; do not claim unexecuted checks passed.
6. Stage only inside the assigned source folder, preserving current per-PR isolation; **no catalog import, DB writes, merge, or cross-source deduplication**. Hand off to the integration reviewer.

If the agent's branch predates the canonical skills or PR #179, fetch their latest versions and the `recommendations` schema from the current `feat/matt-pocock-skill-candidates` integration branch **read-only**. Do not merge or reset the parent into an active child branch without explicit coordination.
