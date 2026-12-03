# Voluntary API for review results and decisions

**Status:** Discussed possible endpoint; authorization and schema open
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

If users opt in, anonymized review outcomes could help assess how useful each signal is without scanning their private repositories on Iron Bro servers.

## Intended behavior

- Candidate operation: POST /api/reviews/report or a similarly named endpoint; exact route is not decided.
- Accept only minimal known fields such as catalog version, optional reviewId, selected signal ID, checked/not-checked state, tentative finding, user-confirmed/false-positive/deferred/fixed or consciously retained decision.
- Separate agent-observed suspicions from human decisions and from independent evidence; do not equate a detected match with a confirmed defect.
- Validate schema, unknown-field policy, limits and duplicate/replay behavior before accepting statistics.
- Never require a result POST as a condition of using copied review prompts or API reads.

## Acceptance criteria if approved

- User explicitly authorizes each class of transmitted data before it leaves their environment.
- The report can omit code, file paths and repository identity entirely; server does not request sensitive payloads by default.
- Missing feedback is stored as missing, not silently interpreted as 'checked and clean'.

## Open decisions and cautions

- No final endpoint name, auth flow, DTO or persistence model was agreed.
- Should users review and edit the exact payload before submission? This is a strong privacy-preserving candidate, not a finalized UX.

## Related ideas

- [07-optional-feedback-in-prompts.md](./07-optional-feedback-in-prompts.md)
- [13-review-sessions-and-reviewid.md](./13-review-sessions-and-reviewid.md)
- [17-consent-privacy-and-minimization.md](./17-consent-privacy-and-minimization.md)
