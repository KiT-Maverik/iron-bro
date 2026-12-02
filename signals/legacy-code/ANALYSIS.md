# Book analysis tracker — Working Effectively with Legacy Code

## Publication

- **Author:** Michael C. Feathers
- **Title:** *Working Effectively with Legacy Code*
- **Edition:** First; first printing September 2004; copyright © 2005 Pearson Education
- **Publisher:** Prentice Hall PTR / Pearson
- **ISBN:** 0-13-117705-2; ISBN-13 9780131177055
- **Official link:** https://www.pearson.com/en-us/subject-catalog/p/Feathers-FEATHERS-WORK-EFFECT-LEG-CODE-p-1/P200000008984/9780131177055
- **Material reviewed:** user-supplied full book PDF, 458 pages including front matter, appendix and index
- **Workflow:** five numbered chapters per batch; one draft PR for all batches; chapter tracking, semantic deduplication and Supporting Publications attribution

## Table of contents and coverage

| Chapter | Name | Status / outcome |
| --- | --- | --- |
| 1 | Changing Software | **Reviewed (batch 1)** — preserve existing behavior; existing CC-023/CC-037 and CI-001 cover actionable risks; no new independent signal |
| 2 | Working with Feedback | **Reviewed (batch 1)** — enriched TE-002, TE-004, TE-006, CI-001; no duplicate quick-feedback signal |
| 3 | Sensing and Separation | **Reviewed (batch 1)** — new LC-001 (sensing), LC-002 (separation); enriched TE-006 |
| 4 | The Seam Model | **Reviewed (batch 1)** — new LC-003 (opaque substitution), LC-004 (variant complexity); seams are techniques, not problems by themselves |
| 5 | Tools | **Reviewed (batch 1)** — enriched TE-020 with fresh test fixtures; CC-037 already covers refactoring-tool behavioral risk |
| 6 | I Don't Have Much Time and I Have to Change It | **Reviewed (batch 2)** — sprout/wrap techniques; AR-005 enriched; integration call sites need separate validation |
| 7 | It Takes Forever to Make a Change | **Reviewed (batch 2)** — new LC-005; CI-004 enriched; lag time is covered by CI-001 |
| 8 | How Do I Add a Feature? | **Reviewed (batch 2)** — TDD and inheritance-based extension; no universal TDD/LSP signal; overlaps with open PR #30 |
| 9 | I Can't Get This Class into a Test Harness | **Reviewed (batch 2)** — LC-002 and TE-006 enriched; constructor/global/parameter problems largely covered |
| 10 | I Can't Run This Method in a Test Harness | **Reviewed (batch 2)** — LC-001, LC-002, TE-006 and AR-017 enriched; sealed vendor API boundaries cross-map to PR #31 |
| 11 | I Need to Make a Change. What Methods Should I Test? | Not reviewed |
| 12 | I Need to Make Many Changes in One Area | Not reviewed |
| 13 | I Need to Make a Change, but I Don't Know What Tests to Write | Not reviewed |
| 14 | Dependencies on Libraries Are Killing Me | Not reviewed |
| 15 | My Application Is All API Calls | Not reviewed |
| 16 | I Don't Understand the Code Well Enough to Change It | Not reviewed |
| 17 | My Application Has No Structure | Not reviewed |
| 18 | My Test Code Is in the Way | Not reviewed |
| 19 | My Project Is Not Object Oriented. How Do I Make Safe Changes? | Not reviewed |
| 20 | This Class Is Too Big and I Don't Want It to Get Any Bigger | Not reviewed |
| 21 | I'm Changing the Same Code All Over the Place | Not reviewed |
| 22 | I Need to Change a Monster Method and I Can't Write Tests for It | Not reviewed |
| 23 | How Do I Know That I'm Not Breaking Anything? | Not reviewed |
| 24 | We Feel Overwhelmed. It Isn't Going to Get Any Better | Not reviewed |
| 25 | Dependency-Breaking Techniques | Not reviewed — individual techniques are remedies, only resulting diagnosable problems should become signals |
| Appendix | Refactoring | Not reviewed — appendix analysis after main chapters |
| Glossary | Glossary | Not reviewed for semantic candidate definitions |

## Batch 1 — Chapters 1–5

**New:** LC-001, LC-002, LC-003, LC-004 (4). **Existing enhanced / cited:** TE-002, TE-004, TE-006, TE-020, CI-001 (5). **Candidates not promoted:** 7 of the original 11 candidates; mapped to existing records or combined into a more precise signal.

### Candidate mapping

| Candidate discussed | Decision | Reason |
| --- | --- | --- |
| Modifying behavior without regression protection | Existing CC-023 / CC-037 (open PR #31) | Same underlying contract-protection problem; cross-PR publication addition pending |
| Missing fast regression feedback | Existing CI-001, TE-004 | Outcome and test-tier mechanics already defined |
| Integration tests masquerading as unit tests | Existing TE-002, TE-004 | Meaningful concern is unnecessary scope and lack of fast selection, not the test name |
| Overreliance on end-to-end tests | Existing TE-002 / TE-004 | Preserve necessary cross-system tests, address inappropriate default scope |
| Excessive transitive dependencies block tests | Existing TE-006 and new LC-002 | LC-002 is narrowly about executing independently relevant logic when infrastructure is hardwired |
| Unobservable external side effects | **New LC-001** | Sensing is independently actionable even when the component can execute |
| Hardwired dependencies without seams | **New LC-002** | Separation specifically focuses on mandatory unrelated infrastructure |
| Excessive conditional compilation | **New LC-004** | Only when supported variants have material divergent behavior and unmanaged verification |
| Implicit dependency substitution | **New LC-003** | Link/classpath substitution is acceptable; *opaque, unverified* substitution is the issue |
| Unsafe behavior-preserving refactoring | Existing CC-037 (open PR #31) | Same risk; add publication to its owner after integration |
| Shared mutable state between tests | Existing TE-020 | Shared-state order dependence is already covered; added book citation |

### Explicit exclusions

- Do **not** introduce a signal enforcing `0.1s` per unit test, forbidding file system/network/database use in all tests, or requiring all tests be unit tests. Those are dated or contextual heuristics.
- Do **not** enforce a particular framework (JUnit, CppUnitLite, FIT) or promote every proposed seam/refactoring technique into a defect.
- Link/preprocessor seams are legitimate in some language environments; flag only demonstrated opacity, behavioral risk or disproportionate complexity.
- Tests with fakes must not be claimed to prove hardware or integration compatibility.

### Cross-PR dependencies / unresolved

- PR #31 currently owns CC-023 and CC-037; add this book's corresponding chapters to those records once the PR is integrated, rather than copying unmerged signal records.
- Revisit new signals against all open source-derived PRs before final review to avoid duplicate signals when branches are integrated.
- No executable repository CI/test run was performed during this batch. Validate against an executable checkout/CI before marking Ready for Review.

## Batch 2 — Chapters 6–10

**New:** LC-005 (1). **Existing records further enriched or credited:** CI-004, AR-005, AR-017, TE-006 (4). **Previously created signals additionally enriched:** LC-001 and LC-002 (2). Five numbered chapters were reviewed, including those yielding no independent signal.

| Chapter | Source insight | Deduplication / outcome |
| --- | --- | --- |
| 6 | Sprout Method/Class and Wrap Method/Class permit localized feature additions where the original change point is unsafe to restructure (pp. 57–76). The original caller's use of the new code is **not** automatically verified by tests of the sprouted code. | AR-005 enriched; CC-023/CC-037 remain broader existing coverage. No new categorical signal requiring every change to be sprouted or wrapped. |
| 7 | Lag time and implementation-level coupling can turn a tiny edit into a broad recompilation (pp. 77–85). | New LC-005 for a specific, measurable code-dependency fan-out. CI-004 covers unrelated CI build scope; CI-001 already covers slow feedback. |
| 8 | Test-driven feature addition and Programming by Difference through subtyping can safely introduce a variant, but excessive overrides and violations of substitutability can require redesign (pp. 87–104). | Existing architecture/Refactoring.Guru overlap; avoid a universal TDD or inheritance prohibition. Source cross-citation with PR #30 after integration. |
| 9 | Constructor side effects, hidden global collaborators, concrete unconstructible parameters, include chains and nested fixture graphs block isolated instantiation (pp. 105–136). | Enriched LC-002, TE-006. CC-035/CC-048 in open PR #31 overlap with constructor/global provider ownership, so no copies. |
| 10 | Private method access, sealed framework types, GUI-coupled commands and unobservable side effects complicate focused testing (pp. 137–150). | Enriched LC-001, LC-002, TE-006 and AR-017; CC-031 covers uncontrolled vendor API leakage in open PR #31. No blanket rule to remove `final`/`sealed` or expose private methods publicly. |

### Diagnostic boundaries preserved
- Technique choices (TDD, sprouting, wrapping, passing null in a test, introducing an interface or an override) are **possible remedies**, not automatic defects.
- Test coverage for the newly extracted behavior does not by itself prove its wiring in the original caller; verify relevant integration behavior when consequential.
- A singleton or static/global access is not defective without a meaningful ownership, lifecycle, state or testability risk.
- Distinguish source-level recompilation fan-out (LC-005) from incorrect CI job scope (CI-004).

### Cross-PR follow-ups (not duplicated here)
- PR #31: CC-023, CC-037, CC-035, CC-048 and CC-031 may receive book references once integrated.
- PR #30: source evidence about inheritance and substitutability from Chapter 8 can support an existing inheritance misuse signal if semantically equivalent.

**Next batch:** Chapters 11–15.

