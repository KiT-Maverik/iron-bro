# Software Engineering at Google (2020) — Iron Bro analysis

## Bibliography and source

- Titus Winters, Tom Manshreck, and Hyrum Wright (curators), _Software Engineering at Google: Lessons Learned from Programming Over Time_. O’Reilly Media, first edition, March 2020 (provided PDF includes September 2020 revision).
- Publisher reference: https://oreil.ly/software-engineering-at-google
- Source: user-provided complete PDF (602 PDF pages); analytical notes only, no book text copied into this repository.
- Interpretation: repository-inspectable signals, not social prescriptions, specific bug reports or unconditional rules.

## Pull request organization

- **PR #58 is the single active consolidated Draft PR** for all 25 chapters and is not merged into `master`.
- Historical batch PRs #59, #60, #61, #65 and #68 were merged into the **PR #58 branch**, not directly into `master`. Their per-chapter analyses and commit references remain as an audit trail.
- Subsequent editorial review, validation and eventual merge are tracked on PR #58. No additional child PR is required for this consolidated review.

## Complete chapter coverage

| Batch | Ch. | Chapter                               | Status   |
| ----- | --: | ------------------------------------- | -------- |
| 1     |   1 | What Is Software Engineering?         | Analyzed |
| 1     |   2 | How to Work Well on Teams             | Analyzed |
| 1     |   3 | Knowledge Sharing                     | Analyzed |
| 1     |   4 | Engineering for Equity                | Analyzed |
| 1     |   5 | How to Lead a Team                    | Analyzed |
| 2     |   6 | Leading at Scale                      | Analyzed |
| 2     |   7 | Measuring Engineering Productivity    | Analyzed |
| 2     |   8 | Style Guides and Rules                | Analyzed |
| 2     |   9 | Code Review                           | Analyzed |
| 2     |  10 | Documentation                         | Analyzed |
| 3     |  11 | Testing Overview                      | Analyzed |
| 3     |  12 | Unit Testing                          | Analyzed |
| 3     |  13 | Test Doubles                          | Analyzed |
| 3     |  14 | Larger Testing                        | Analyzed |
| 3     |  15 | Deprecation                           | Analyzed |
| 4     |  16 | Version Control and Branch Management | Analyzed |
| 4     |  17 | Code Search                           | Analyzed |
| 4     |  18 | Build Systems and Build Philosophy    | Analyzed |
| 4     |  19 | Critique: Google's Code Review Tool   | Analyzed |
| 4     |  20 | Static Analysis                       | Analyzed |
| 5     |  21 | Dependency Management                 | Analyzed |
| 5     |  22 | Large-Scale Changes                   | Analyzed |
| 5     |  23 | Continuous Integration                | Analyzed |
| 5     |  24 | Continuous Delivery                   | Analyzed |
| 5     |  25 | Compute as a Service                  | Analyzed |

## Attribution and deduplication rules

- Compare each candidate by causal mechanism, diagnostics and remediation, not by terminology or category.
- New and existing signals must cite the source in canonical `supportingPublications` metadata with chapter/section context.
- Only add a new signal for a distinct recurring repository-inspectable problem.
- Record rejected and duplicate candidates, including zero-yield chapters.
- No merge until explicitly approved by the user.

## Consolidated review

All 25 chapters have been analyzed, and the five five-chapter batches are **integrated in this single draft PR #58** (not merged into `master`). Historical child PRs #59, #60, #61, #65, #68 supplied the batches and are superseded by this PR. Detailed analysis for Chapters 6–25 lives in the four sibling-origin `software-engineering-at-google-2020-chXX-YY.md` documents.

**Deduplication:** initially drafted SEG-014 and SEG-015 were withdrawn because their mechanisms already exist in canonical REL-014 and REL-019; the book supports those canonical records instead. The 14 retained new IDs are SEG-001–SEG-013 and SEG-016.

## Batch results

### Batch 1 — Chapters 1–5 (child PR, proposed)

**Coverage:** 5/25 chapters; all five read, including management/culture chapters with no qualifying code-level issue. **New:** 2; **substantive enrichment:** 4; **Supporting Publications only:** 2. **Rejected or deferred:** 9 conceptual candidate groups (see below). No signal has been validated against a specific production repository.

| Chapter                          | Source findings and disposition                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. What Is Software Engineering? | **New SEG-001**: consumer reliance on unspecified hash iteration or observable API semantics (Hyrum's Law; Example: Hash Ordering). **CI-001 citation only**: cost of slow feedback and shift-left validation. **CI-004 enriched**: hidden unnecessary dependency edges in distributed build graphs (Example: Distributed Builds). **TE-005 enriched**: important baseline tests must actually be invoked by shared CI (Beyoncé Rule). |
| 2. How to Work Well on Teams     | **No new code-level signal.** Early review and feedback inform existing testing/CI signals but the examples concern human collaboration. Bus factor and blame culture are not inferable reliably from source code alone; a verified undiscoverable contract belongs to DO-002 rather than a personality or staffing signal.                                                                                                            |
| 3. Knowledge Sharing             | **New SEG-002**: authoritative documentation factually contradicts live code/configuration (Updating Documentation; Code). **DO-002 enriched**: an important guide must be reliably discoverable to the relevant maintainer (Creating Documentation). **AR-015 citation only**: fragmented groups may maintain conflicting versions of one rule (Challenges to Learning; Canonical Sources).                                           |
| 4. Engineering for Equity        | **TE-021 enriched** for behavior-sensitive evaluation cases across documented user requirements (Bias Is the Default; Building Multicultural Capacity). This is a repository-inspectable test coverage concern; the chapter's wider staffing, social fairness and hiring recommendations are not automatically code findings.                                                                                                          |
| 5. How to Lead a Team            | **No qualifying new or existing signal.** The six named management antipatterns are about human leadership, hiring, coaching and trust rather than identifiable code/configuration decisions.                                                                                                                                                                                                                                          |

#### Signal changes and attribution

- **Created:** `signals/software-engineering-google/SEG-001.md`, `SEG-002.md` (2).
- **Existing, substantively enriched:** `CI-004`, `DO-002`, `TE-005`, `TE-021` (4).
- **Existing, publication only:** `CI-001`, `AR-015` (2).
- All eight affected signal documents carry structured `supportingPublications` entries with title, source chapter/section and the publisher link.

#### Rejected, consolidated or deferred candidate groups (9)

1. **Hyrum's Law as a universal ban:** a principle, not independently a defect; SEG-001 requires a demonstrable unsupported consumer assumption.
2. **Forking dependencies always bad:** legitimate isolation/optimization trade-off; defer dedicated dependency lifecycle analysis to Chapter 21.
3. **All development tasks must scale like Google's:** depends on project lifetime and economics; not a repository signal.
4. **Working privately / genius myth:** collaboration behaviors, not independently verifiable code defects.
5. **Bus-factor measured from team size:** staffing inference cannot be made from code alone; real missing operational guidance can be inspected via DO-002.
6. **Parroting and haunted graveyards as psychological diagnoses:** no finding without a specific replicated or unmaintainable code mechanism; consult AR-008/AR-015/LC-specific signals.
7. **Mandated mentorship, office layout and psychological safety:** organizational practices, outside code-review evidence gate.
8. **Hiring, personnel management and leadership antipatterns (Chapter 5):** outside source-code scope.
9. **Generalized equity / demographic compliance from sparse tests (Chapter 4):** cannot infer harmful model outcomes or user demographics from absent labels; inspect only concrete product obligations and test inputs (TE-021).

#### Evidence/overlap safeguards

- SEG-001 is distinct from API-002's pagination ordering, API-010's published breaking changes and from inconsequential unordered iteration.
- SEG-002 requires a _verified false current statement_, not a mere missing hyperlink (DO-003), distant accurate documentation (DO-002), or two independent representations (AR-015).
- TE-021 is limited to inspectable behavior-sensitive cases with a known target audience/contract; the source's ML model incident is an illustration, not a claim about arbitrary software projects.
- Full source text was inspected in the user-provided 602-page PDF; references identify the book's numbered chapters and section titles.
- Validation: structured frontmatter and required sections checked for this batch; no full CI run or repository integration tests have been executed from the GitHub-only workspace.
- Next batch: Chapters 6–10. Stop at this five-chapter boundary pending user instruction.
