# Review sessions, reviewId and served-versus-checked signals

**Status:** Discussed data model; optional and unimplemented
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

Meaningful feedback statistics require knowing which signals the agent saw and which it actually checked. We proposed an anonymous reviewId to correlate optional reports with a particular set and catalog version.

## Intended behavior

- When useful, create a short-lived review session recording the catalog version and signal IDs actually served.
- Distinguish 'served to an agent', 'actually inspected against code', 'potential issue found', and 'user decision'.
- Avoid treating the mere creation of reviewId as proof of code analysis or permission to store results.
- Keep a workflow usable without registration, session creation or reporting.
- Design expiry, data retention and replay protection without making reviewId a durable person or repository identifier.

## Acceptance criteria if approved

- A submitted result can be matched to the exact served set/version where such a session exists.
- The same review cannot inflate counts through accidental duplicate submissions.
- A user who declines feedback can still consume signals normally.

## Open decisions and cautions

- Should reviewId be assigned on every read or only when the user opts into reporting? The privacy-preserving default favors minimal collection.
- What session expiry and storage approach are appropriate? Not yet decided.

## Related ideas

- [14-voluntary-review-report-api.md](./14-voluntary-review-report-api.md)
- [16-exposure-bias-and-report-deduplication.md](./16-exposure-bias-and-report-deduplication.md)
- [17-consent-privacy-and-minimization.md](./17-consent-privacy-and-minimization.md)
