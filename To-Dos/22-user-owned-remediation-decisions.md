# Signals are review leads; users decide whether to remediate

**Status:** Explicitly agreed core product principle
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

A pattern is not universally bad. For a particular product, a broad export, extra compatibility layer, monolithic component or intentional file list may be a sensible and documented trade-off.

## Intended behavior

- Present each signal as a lead to investigate, never as an automatic defect or refactoring order.
- Reviewers should inspect implementation context, show actual evidence and explain plausible impact and relevant exceptions.
- Separate potential finding, verified project-specific concern, accepted exception and completed fix in both human UI and optional report data.
- Leave the final change/keep decision to the user; explicitly support 'intentionally retain' without treating it as a failure.
- Avoid severity or correctness claims based only on a code pattern appearing in a syntax search.

## Acceptance criteria if approved

- A result may reasonably conclude 'not applicable' or 'deliberate trade-off' with explanation.
- Prompts and site copy do not say all 177 candidate signals are mandatory rules.
- If multiple patterns point at one code site, the user receives a coherent risk explanation rather than multiple commands to refactor.

## Open decisions and cautions

- Exact wording and labels in a future UI can evolve, but the user's decision authority is a fixed principle.
- Independent verification of any candidate's prevalence remains separate from this review contract.

## Related ideas

- [03-signal-detail-pages.md](./03-signal-detail-pages.md)
- [05-copy-review-prompts.md](./05-copy-review-prompts.md)
- [14-voluntary-review-report-api.md](./14-voluntary-review-report-api.md)
- [21-overlap-and-duplicate-findings.md](./21-overlap-and-duplicate-findings.md)
