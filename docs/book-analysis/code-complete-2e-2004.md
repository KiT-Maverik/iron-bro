# Code Complete (2nd edition, 2004) — Iron Bro book analysis

## Bibliography and provenance

- **Book:** Steve McConnell, *Code Complete: A Practical Handbook of Software Construction*, 2nd edition (2004).
- **Publisher:** Microsoft Press, a division of Microsoft Corporation.
- **ISBN:** 978-0-7356-1967-8 (ISBN-10: 0-7356-1967-0).
- **Publication listing:** https://www.microsoftpressstore.com/store/code-complete-9780735619678
- **Source analyzed:** User-provided 952-page PDF; printed page references below follow the book, not PDF page numbers.
- **Scope:** One dedicated draft PR, five sequential chapters per batch, stop after each batch until the user's next `go`.

### Microsoft attribution: essential evidence boundary

**Microsoft Press published the book; publication is not a verified Microsoft engineering observation.** The copyright page explicitly says that the book represents the author's views and that its illustrative organizations and events are fictitious unless separately established. No signal extracted merely from the book may be reported as “observed at Microsoft,” assigned Microsoft as a reporter, or counted as a real-world review confirmation. New or previously existing signals receive a `supportingPublications` entry attributing the relevant passage to **Steve McConnell and Microsoft Press (2004)**. Preserve existing `basis`, `source`, and `reporter`; attribution does not change their meaning. Only a separately evidenced, specifically identified Microsoft incident could support an employer-specific observation; require the exact passage and independent context.

The book synthesizes published research and professional experience from many sources. It is evidence of a published engineering recommendation, not telemetry or an employer case-study database. Do not turn general guidance into unconditional code-review rules; evaluate modern language/runtime features and supported exceptions. Do not quote long source passages or commit copyrighted book content.

## Complete contents and status

| # | Chapter | Status |
| --- | --- | --- |
| 1 | Welcome to Software Construction | Analyzed (batch 1) |
| 2 | Metaphors for a Richer Understanding of Software Development | Analyzed (batch 1) |
| 3 | Measure Twice, Cut Once: Upstream Prerequisites | Analyzed (batch 1) |
| 4 | Key Construction Decisions | Analyzed (batch 1) |
| 5 | Design in Construction | Analyzed (batch 1) |
| 6 | Working Classes | Pending |
| 7 | High-Quality Routines | Pending |
| 8 | Defensive Programming | Pending |
| 9 | The Pseudocode Programming Process | Pending |
| 10 | General Issues in Using Variables | Pending |
| 11 | The Power of Variable Names | Pending |
| 12 | Fundamental Data Types | Pending |
| 13 | Unusual Data Types | Pending |
| 14 | Organizing Straight-Line Code | Pending |
| 15 | Using Conditionals | Pending |
| 16 | Controlling Loops | Pending |
| 17 | Unusual Control Structures | Pending |
| 18 | Table-Driven Methods | Pending |
| 19 | General Control Issues | Pending |
| 20 | The Software-Quality Landscape | Pending |
| 21 | Collaborative Construction | Pending |
| 22 | Developer Testing | Pending |
| 23 | Debugging | Pending |
| 24 | Refactoring | Pending |
| 25 | Code-Tuning Strategies | Pending |
| 26 | Code-Tuning Techniques | Pending |
| 27 | How Program Size Affects Construction | Pending |
| 28 | Managing Construction | Pending |
| 29 | Integration | Pending |
| 30 | Programming Tools | Pending |
| 31 | Layout and Style | Pending |
| 32 | Self-Documenting Code | Pending |
| 33 | Personal Character | Pending |
| 34 | Themes in Software Craftsmanship | Pending |
| 35 | Where to Find More Information | Pending |

The Preface, checklists, bibliography and index also require a final supplementary coverage review; these are not numbered chapters.

## Batch 1 — chapters 1–5 (complete)

| Chapter / source | Repository-observable candidate | Canonical outcome / reason |
| --- | --- | --- |
| 1, §§1.1–1.3 | Treat construction, debugging or engineering discipline itself as a code smell | **Not a signal**; development-process framing without a specific source-visible defect |
| 2, §§2.1–2.3 | Rigid metaphor or single-methodology allegiance | **Not a signal**; heuristic framing, not a concrete inspectable implementation defect |
| 3, §§3.1–3.4 | Missing problem definition and upfront preparation | **Not promoted**; requirements/process concern without demonstrable defective code-level cause. Apply only if a concrete violated repository contract can be traced |
| 3, §3.5, pp. 45–46 | Unexpected direct communication between subsystems in a declared architecture | **AR-027**; requires a real, documented layering/dependency boundary, not merely a missing diagram |
| 3, §3.5, pp. 45–53 | Architecture must account for data, resources, errors, performance and change | **No catch-all signal**; these are distinct constraints and mostly later-chapter topics; investigate the concrete mechanism before matching existing signals |
| 4, §4.1, pp. 61–66 | Programming-language suitability | **Not promoted**; technology choice alone is not bad code, and 2004 language comparisons are historically contingent |
| 4, §4.2, p. 66 | Equivalent components use inconsistent programming conventions | **AR-006**; only when inconsistency materially obscures architecture or maintenance; no enforced formatting preference |
| 4, §§4.3–4.4, pp. 66–70 | Choosing inappropriate construction practices for technology maturity | **Not a signal** without source-visible consequences and a concrete decision that violates supported constraints |
| 5, §5.2, pp. 79–81; §5.3, p. 105 | Low cohesion / unrelated responsibilities in one owner | **AR-005**, not a new class-size rule |
| 5, §5.3, pp. 92–93, 100 | Internal implementation details needlessly public | **AR-017**; a package/public consumer boundary and demonstrated cost must exist |
| 5, §5.3, pp. 94–95, 107 | Changeable decisions, constants and data ownership scattered among modules | **AR-015**, not a second duplication signal |
| 5, §5.3, pp. 100–102 | Coupling to undocumented collaborator-internal semantics | **CC-013**; distinguish from unsafe temporal operation order and purposeful contract-level coupling |
| 5, §5.3, p. 102 | Hidden initialization / operation-order prerequisite | **CC-018**, not a second semantic-coupling report for the same root cause |
| 5, §5.3, pp. 103–105 | Force-fitting patterns or creating an abstraction only to use it | **AR-009**; assess demonstrated cost and real extension needs, not the mere presence of a pattern |
| 5, §5.3, pp. 89–99 | Information hiding, encapsulation, subclassing and change isolation | **Covered by existing AR-005, AR-017, AR-015, AR-009 and related signals**; do not turn every design heuristic into a duplicate |
| 5, §§5.4–5.5, pp. 110–121 | Iterative designs, prototyping, top-down/bottom-up and methodology choice | **Not promoted**; methods for developing design, not independent code-level symptoms |

**Batch-1 outcome:** 0 new signals; 0 substantive content enrichments; 8 existing records given the relevant Microsoft Press supporting publication (AR-005, AR-006, AR-009, AR-015, AR-017, AR-027, CC-013, CC-018). All first-five-chapter opportunities were considered in the source; the decision not to create a new record follows semantic deduplication, not absence of useful material.

**Next batch:** chapters 6–10. After this batch, stop pending `go`. Revisit citations and semantic coverage when other book PRs are merged.

## Validation and limitations

- Source chapters and specific sections verified against the supplied PDF. Existing canonical signal descriptions and metadata checked before amendments.
- Citation must match the *2004 second edition* and its printed chapter/section/pages; Microsoft Press is the publisher, **not** a real-world finding reporter.
- Executable local repository validation/CI is not claimed green from this connector-only review. Recheck every affected file in the final PR review.
