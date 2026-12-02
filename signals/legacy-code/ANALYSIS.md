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
| 6 | I Don't Have Much Time and I Have to Change It | Not reviewed |
| 7 | It Takes Forever to Make a Change | Not reviewed |
| 8 | How Do I Add a Feature? | Not reviewed |
| 9 | I Can't Get This Class into a Test Harness | Not reviewed |
| 10 | I Can't Run This Method in a Test Harness | Not reviewed |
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

**Next batch:** Chapters 6–10.
