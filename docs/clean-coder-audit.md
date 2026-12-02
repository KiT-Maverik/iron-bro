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
| 7. Acceptance Testing | 95–111 | **Pending analysis:** acceptance oracle validity, repeatable manual regression, GUI test coupling, broken CI gate. | — |
| 8. Testing Strategies | 113–119 | **Pending:** composition and testing-layer gaps; avoid numerical test-pyramid mandates. | — |
| 9. Time Management | 121–133 | Pending | — |
| 10. Estimation | 135–148 | Pending | — |
| 11. Pressure | 149–155 | Pending | — |
| 12. Collaboration | 157–166 | Pending | — |
| 13. Teams and Projects | 167–171 | Pending | — |
| 14. Mentoring, Apprenticeship, and Craftsmanship | 173–185 | Pending | — |
| Appendix A. Tooling | 187–204 | Pending | — |

## Deduplication boundaries

- **CC-023**: supported critical behavior without meaningful protection; **CC-037**: a particular purportedly behavior-preserving structural change without credible baseline validation.
- **TE-007**: coverage instrumentation, **not** demands for perfect coverage scores.
- **CC-016**: realistic non-atomic shared-state interleaving, not all concurrent code.
- **TE-006**: unreasonable production-code coupling that prevents economical focused tests, not a blanket ban on private helpers.
- Compare any new candidate to CC-034, TE-015, TE-018, TE-021, CC-032, and the separately preserved second-edition CC-055 before creating a new ID.

## Validation and next steps

- [x] Confirmed 2011 edition and page ranges from the user-uploaded PDF.
- [x] Reviewed Chapters 1–6; added attribution to mapped existing signals, preserving ID, origin and reporter.
- [ ] Review Chapters 7–8; introduce independent candidates only when distinct.
- [ ] Review Chapters 9–14 and Appendix A sequentially.
- [ ] Validate unique IDs, metadata, cited source fidelity, semantic overlap and repo checks; independent editorial review before Ready for Review.
