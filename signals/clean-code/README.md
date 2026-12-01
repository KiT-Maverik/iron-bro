# Clean Code review signals

Source: Robert C. Martin, *Clean Code: A Handbook of Agile Software Craftsmanship*, first edition (2008), ISBN 978-0-13-235088-4. [Official Pearson edition](https://www.pearson.com/en-us/subject-catalog/p/redirected-product/P200000009044/9780132350884).

This directory contains independently authored, contextual review signals inspired by the book. It does not reproduce the source text or examples. Each new signal follows the [knowledge contract](../KNOWLEDGE-CONTRACT.md), cites the official publication in `supportingPublications`, and identifies the printed page and chapter 17 heuristic (where applicable).

A book heuristic is an investigation lead, not a prohibition. A useful signal needs concrete detection evidence, possible consequences, conditional remediation and realistic exceptions. Check the existing catalog and the Refactoring.Guru work in [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30) before creating any new signal. Enrich an existing signal if it covers the same actionable defect; preserve its ID and attribution.

## Chapter 17 processing batches

| Batch | Source heuristics | Count | Status |
| --- | --- | ---: | --- |
| 1 | C1–C5, E1–E2, F1–F4, G1–G11 | 22 | Reviewed: 10 new, 11 mapped to existing, 1 not promoted |
| 2 | G12–G33 | 22 | Reviewed: 9 new signals from 7 heuristics, 14 mapped to established coverage, 1 not promoted |
| 3 | G34–G36, J1–J3, N1–N7, T1–T9 | 22 | Reviewed: 7 new signals from 10 heuristics, 10 mapped to existing coverage, 2 not promoted |

Batch 2 new documents: **CC-011–CC-018** and **CC-026** (added during source-fidelity review). G26 is deliberately decomposed into three concrete checks (uniqueness assumptions, monetary precision, concurrent updates) instead of publishing a vague generic rule. G32 reuses CC-011; G33 has its own narrow CC-026 for repeated boundary computations, separate from CC-006 for incorrect boundary behavior. G29 is not promoted as an independently actionable syntax/style signal.

Batch 3 new documents: **CC-019–CC-025**. G34 and G35 have distinct functional/architectural signals; J2 is Java-specific; naming guidance is combined where the underlying defect is loss of semantic clarity; T1/T3, T4 and T6 are treated as distinct testing gaps. J1 (preference for wildcard Java imports) and T7 (using failure patterns as a debugging technique) are not promoted as independent defects. Existing signals were enriched for N2, N3, T2, T5, T8 and T9. G36, J3 and N4/N7 are already covered by documents on the still-open Refactoring.Guru branch and must be attributed there after merge.

**All 66 heuristics have now been triaged in three batches, producing 26 new documents.** A follow-up source-fidelity review split G33 from G3, normalized source page citations and confirmed each new document contains all required review sections and the Pearson publication link. Remaining work: reconcile publications in documents owned by PR #30 after it merges; complete executable repository checks and independent content review before marking this PR ready.

The [PR #31 description](https://github.com/KiT-Maverik/iron-bro/pull/31) records the exact batch mappings and follow-ups; it is the progress tracker. Source links for documents owned by the still-open PR #30 must be added after those documents become available on the target branch. No runtime schema or database change is required.
