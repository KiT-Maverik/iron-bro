# Clean Code review signals

Source: Robert C. Martin, *Clean Code: A Handbook of Agile Software Craftsmanship*, first edition (2008), ISBN 978-0-13-235088-4. [Official Pearson edition](https://www.pearson.com/en-us/subject-catalog/p/redirected-product/P200000009044/9780132350884).

This directory contains independently authored, contextual review signals inspired by the book. It does not reproduce the source text or examples. Each new signal follows the [knowledge contract](../KNOWLEDGE-CONTRACT.md), cites the official publication in `supportingPublications`, and identifies the printed page and chapter 17 heuristic (where applicable).

A book heuristic is an investigation lead, not a prohibition. A useful signal needs concrete detection evidence, possible consequences, conditional remediation and realistic exceptions. Check the existing catalog and the Refactoring.Guru work in [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30) before creating any new signal. Enrich an existing signal if it covers the same actionable defect; preserve its ID and attribution.

## Chapter 17 processing batches

| Batch | Source heuristics | Count | Status |
| --- | --- | ---: | --- |
| 1 | C1–C5, E1–E2, F1–F4, G1–G11 | 22 | Reviewed: 10 new, 11 mapped to existing, 1 not promoted |
| 2 | G12–G33 | 22 | Reviewed: 8 new signals from 6 heuristics, 15 mapped to established coverage, 1 not promoted |
| 3 | G34–G36, J1–J3, N1–N7, T1–T9 | 22 | Pending |

Batch 2 new documents: **CC-011–CC-018**. G26 is deliberately decomposed into three concrete checks (uniqueness assumptions, monetary precision, concurrent updates) instead of publishing a vague generic rule. G32 reuses CC-011 and G33 enriches CC-006; G29 is not promoted as an independently actionable syntax/style signal.

The [PR #31 description](https://github.com/KiT-Maverik/iron-bro/pull/31) records the exact batch mappings and follow-ups; it is the progress tracker. Source links for documents owned by the still-open PR #30 must be added after those documents become available on the target branch. No runtime schema or database change is required.
