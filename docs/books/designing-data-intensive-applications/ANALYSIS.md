# Designing Data-Intensive Applications — signal extraction audit

## Bibliography and source fidelity

- **Author:** Martin Kleppmann.
- **Work:** *Designing Data-Intensive Applications: The Big Ideas Behind Reliable, Scalable, and Maintainable Systems*.
- **Supplied source:** O'Reilly Media **Sixth Early Release (July 11, 2016)**, 491 PDF pages (copyright 2016). This is **not** the final March 2017 first edition.
- **Publisher's first-edition book page (reference URL, not a claim of identical source pagination):** https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/
- **Printed page labels and section names below refer only to the supplied early-release PDF.** The missing final chapter is neither silently inferred nor reported as analyzed.
- **Repository base:** `master`, not the old `main` snapshot. Dedicated branch `content/designing-data-intensive-applications-2016`. One draft PR for all batches.
- **Method:** inspect every chapter, identify repository-visible code/config/schema/test decisions and their causal mechanisms; compare against canonical records before adding source-specific supporting publications. Book design choices are not universal rules. Each count below is per distinct signal document, not per topic mention.

## Complete contents and progress (supplied PDF)

| Batch | Chapter | Source's title | Printed pages | Status |
| --- | ---: | --- | --- | --- |
| 1 | 1 | Reliable, Scalable and Maintainable Applications | 1–20 | In progress |
| 1 | 2 | Data Models and Query Languages | 25–62 | In progress |
| 1 | 3 | Storage and Retrieval | 67–100 | In progress |
| 1 | 4 | Encoding and Evolution | 107–135 | In progress |
| 1 | 5 | Replication | 145–186 | In progress |
| 2 | 6 | Partitioning | 191–208 | Not started |
| 2 | 7 | Transactions | 213–257 | Not started |
| 2 | 8 | The Trouble with Distributed Systems | 265–302 | Not started |
| 2 | 9 | Consistency and Consensus | 311–363 | Not started |
| 2 | 10 | Batch Processing | 377–416 | Not started |
| 3 | 11 | Stream Processing | 425–462 | Not started |

**Source limitation:** The early-release contents end with Chapter 11, not with Chapter 12 of the final first edition; a review of this PDF cannot certify final-edition coverage.

## Batch 1 — chapters 1–5

Full outcome table, deduplication mappings, new/enriched/publication-only inventories and rejects will be updated alongside the signal commits. Until then, this batch is in progress.

## Editorial constraints and collision checks

- Existing `REL-013` covers mutable cache invalidation; do not duplicate that as a generic cache problem.
- Existing `DB-001` covers true N+1 query behavior; a document-model limitation is not automatically a separate finding.
- Existing `DB-005` covers unverified planner/index assumptions; avoid redundant missing-index labels.
- Existing `DB-008` and `BE-013` cover online schema and event contract compatibility respectively.
- Existing `API-036` covers destructive full-resource replacements; use source-specific enrichment for unknown-field round-trip loss.
- Existing `BE-010` covers out-of-order projection writes; causal-prefix reads are related but not identical.
- Existing `DB-006` covers unprotected read-modify-write; concurrent multi-replica reconciliation needs independent evidence before a narrower finding is justified.
- This audit cannot infer successful CI execution from GitHub connector content reads. Validation results must be stated separately.

## Future batches

- Batch 2: Chapters 6–10 in this same PR. Stop and report after completing these five.
- Batch 3: Chapter 11 and final cross-book review, with unresolved source-version limitations clearly documented. No merge without owner authorization.
