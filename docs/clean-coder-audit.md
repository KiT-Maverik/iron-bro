# The Clean Coder (2011) — source and signal audit

**Source:** Robert C. Martin, *The Clean Coder: A Code of Conduct for Professional Programmers* (Pearson/Prentice Hall, 2011), ISBN 978-0-13-708107-3. [Publisher page](https://www.informit.com/store/clean-coder-a-code-of-conduct-for-professional-programmers-9780137081073). Page numbers are the book's **printed** numbers, not the 244-page PDF viewer offset.

This is a chapter-by-chapter **differential audit** stacked on [PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31) (first-edition *Clean Code*, 2008). *The Clean Coder* (2011) is a separate work. The abandoned 2025 second-edition changes were preserved in `archive/clean-code-second-edition-pr37-latest` before resetting this PR to its parent.

## Decision policy

A recommendation becomes a signal only if an agent can investigate a concrete code, test, CI or repository condition and distinguish true positives from false positives. Use verified source chapter/printed-page citations, risk, detection, remediation and exceptions. Map existing conditions to existing IDs and add source attribution; do **not** duplicate them or convert general professional advice into code defects.

## Chapter ledger

| Source chapter | Printed pages | Decision | Signal IDs |
| --- | --- | --- | --- |
| 1. Professionalism | 7–22 | **Enrich existing:** untested critical nightly processing before a rushed release; fast and meaningful automated assurance; safe incremental refactoring. Reject a universal 100% coverage requirement. | CC-023, CC-037, TE-007 |
| 2. Saying No | 23–44 | **Existing:** deadline-driven test omissions are risky only where important behavior is unprotected; dialogue about saying no is not independently code-observable. | CC-023 |
| 3. Saying Yes | 45–56 | **Existing:** cutting regression assurance for a commitment is already covered; negotiation/commitment language is not a code signal. | CC-023 |
| 4. Coding | 57–76 | **Enrich existing:** circular-buffer state used by application and interrupt contexts; require a demonstrable concurrent invariant violation. Fatigue/flow and personal process advice are not signals. | CC-016 |
| 5. Test Driven Development | 77–84 | **Enrich existing:** test-first exposes unnecessary coupling and can help keep structure changeable. No signal for not using TDD itself. | TE-006, CC-037 |
| 6. Practicing | 85–94 | **No signal:** katas, coding dojos, practice are not observable repository defects. | — |
| 7. Acceptance Testing | 95–111 | **3 new:** incorrect acceptance oracle (the book illustrates requirements ambiguity; the test-oracle form is an explicit editorial inference), repeatedly manual acceptance gate, perpetually broken CI baseline. **Enrich existing:** GUI-vs-API test scope, self-validating tests, deliberate test weakening. | **TE-022, TE-023, CI-019**; TE-002, CC-034, TE-018 |
| 8. Testing Strategies | 113–119 | **1 new:** real production component composition lacks a meaningful wiring/interoperability check. **Enrich existing:** the testing pyramid is a heuristic, not mandatory numerical quotas. | **TE-024**; TE-015 |
| 9. Time Management | 121–133 | **No new signal:** scheduling, meetings, concentration and time-boxing are not specific reviewable code defects. | — |
| 10. Estimation | 135–148 | **1 new:** the embedded-software case on pp. 136–137 shows a local edit forcing replacement of 32 separately replaceable ROM chips because the entire executable was globally linked. This is a deployment-coupling signal when independent replacement has real cost. Probability/PERT/commitments are not code defects. | **AR-024** |
| 11. Pressure | 149–155 | **Existing:** knowingly sacrificing necessary checks for a deadline is already covered by CC-023/TE-018. Stress response and professional boundaries are not code evidence. | CC-023, TE-018 (no new ID) |
| 12. Collaboration | 157–166 | **No new signal:** team communication, collective ownership and pairing are collaboration practices; absence of pairing is not itself a defect. | — |
| 13. Teams and Projects | 167–171 | **No new signal:** team staffing and project allocation are management decisions; no separately verifiable code failure mode established. | — |
| 14. Mentoring, Apprenticeship, and Craftsmanship | 173–185 | **No new signal:** knowledge transfer, teaching and apprenticeship are not independently diagnosable defects in code. | — |
| Appendix A. Tooling | 187–204 | **Enrich existing:** local/CI environment mismatch, test discovery/isolation, concise test feedback, rapid focused validation, and keeping a meaningful build baseline. Neither a particular IDE nor numerical test-pyramid quota is mandatory. | CI-001, CI-009, CI-010, CI-019, TE-005, TE-020, TL-005, CC-034 |

## New signals produced

| ID | Source | Primary observable failure mode | Distinct from |
| --- | --- | --- | --- |
| TE-022 | Ch. 7, pp. 99–103, 107–109 | A verified acceptance oracle contradicts the independently established requirement | AI-specific second-edition CC-055; TE-021 fixtures; CC-023 missing protection |
| TE-023 | Ch. 7, pp. 100–105 | Repeatedly executing stable acceptance checks manually has material regression cost/omission risk | CC-034 automatic run with no machine verdict; CC-023 isolated unprotected behavior |
| CI-019 | Ch. 7, pp. 110–111; App. A, p. 197 | A required red build is normalized while integration continues | TE-018 changing checks to fake green; CI-009 divergent environments |
| TE-024 | Ch. 8, pp. 117–118 | Production component wiring/communication has no representative check | CC-032 external-provider API semantics; TE-006 focused testability |
| AR-024 | Ch. 10, pp. 136–137 | A local code change forces materially costly replacement of unrelated independently replaceable deployment units | CI-004 unnecessary build scope; pending second-edition CC-052/CC-053 |

All new signals are **literature-derived**, not observed incidents; claims beyond the book's concrete examples are clearly editorially qualified. New codes use the respective primary category (`TE`, `CI`, `AR`), not an arbitrary new book-based category. Existing IDs preserve their original source/reporter attribution.

## Deduplication boundaries

- **CC-023**: supported critical behavior without meaningful protection; **CC-037**: a particular purportedly behavior-preserving structural change without credible baseline validation.
- **TE-007**: coverage instrumentation, **not** demands for perfect coverage scores.
- **CC-016**: realistic non-atomic shared-state interleaving, not all concurrent code.
- **TE-006**: unreasonable production-code coupling that prevents economical focused tests, not a blanket ban on private helpers.
- Compare any new candidate to CC-034, TE-015, TE-018, TE-021, CC-032, and the separately preserved second-edition CC-055 before creating a new ID.

## Citation completeness (Appendix A follow-up)

Appendix A, p. 198 additionally confirms that tests should be inexpensive to invoke, that the normal result should communicate an unambiguous verdict, and that concise success reports avoid low-value output. The source was added to existing **CI-001** (slow validation feedback) and **TL-005** (excessive log verbosity), while the existing *The Clean Coder* citation in **CC-034** was expanded to cover Appendix A. No new signal was created for these repeated mechanisms. This brings the count of existing enriched signals to **15**.

## Validation and next steps

- [x] Confirmed 2011 edition and page ranges from the user-uploaded PDF.
- [x] Reviewed Chapters 1–6; added attribution to mapped existing signals, preserving ID, origin and reporter.
- [x] Reviewed Chapters 7–8 in sequence and created TE-022, TE-023, TE-024, CI-019 with cited source and exceptions.
- [x] Reviewed Chapters 9–14 and Appendix A; created AR-024 from a specific deployment case; enriched existing testing/CI records.
- [x] Independent editorial review of all **20** changed signals (5 new, 15 existing) against the authoring contract and chapter evidence; 14 signal documents refined in the follow-up review.
- [x] Re-read the accessible full *The Clean Coder* PDF, including the relevant Chapters 1, 4–5, 7–8, 10 and Appendix A passages. Verified the 2011 publisher record, the first-edition *Clean Code* publisher record, and the referenced `ub-mode` revision. Corrected TE-022 to reflect Chapter 7's explicit negotiation of mistaken acceptance tests.
- [x] Executed a programmatic static scan of all 20 changed files for matching IDs/paths, expected Markdown sections, populated publication references and allowed category values; corrected unsupported `context` on TL-005 and overbroad tags on TE-002, TE-006, TE-007, TE-022 and AR-024.
- [x] Inspected the branch-vs-parent comparison: still 20 changed signals plus this audit, with no deletions and no unrelated application changes. Updates used an expected-HEAD check to avoid overwriting concurrent branch work.
- [ ] Run the repository's **executable** schema/format/build checks. This review had GitHub API file access but no checked-out repository/CI runner. No Actions runs or combined status checks were reported for the reviewed commit, so no check is claimed to have passed.
- [ ] Independently verify the *full* first-edition *Clean Code* text behind inherited 2008 page-level citations where used. Its official Pearson edition/ISBN URL was verified, but the complete primary text was not available to this review. Existing 2008 attributions were preserved without claiming page-by-page verification.
