# Triage and editorial review for proposed signals

**Status:** Discussed editorial idea; workflow undecided
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

Accepting every submitted observation as a new signal would create redundant, vague or false instructions. Earlier conversations considered classifying submissions as new, extension, or duplicate.

## Intended behavior

- Evaluate whether the idea is an independent failure mechanism, a narrower instance of an existing signal, a useful exception or a duplicate.
- Check correctness of conditions, evidence requirements, practical consequences, remediation and legitimate project-specific trade-offs.
- Distinguish an AI-generated idea from a user-observed case and from independently verified evidence.
- Preserve stable IDs; if consolidation is justified later, record aliases or redirects rather than silently reusing identifiers.
- Keep decision rationale in a durable contribution discussion without writing a full approval workflow into each signal file.

## Acceptance criteria if approved

- An unreviewed contribution cannot silently become a confirmed rule or live API response.
- A justified specialization may coexist with a broad signal if their checks or scopes differ.
- Editorial review is reproducible enough that a second reviewer can understand why it was accepted, extended or rejected.

## Open decisions and cautions

- Whether review is via GitHub PR, a site moderation queue or a hybrid system remains open.
- A full independent second-pass review of the current 177 candidates is not yet equivalent to empirical validation.

## Related ideas

- [18-community-signal-submissions.md](./18-community-signal-submissions.md)
- [20-proposer-attribution-and-voluntary-profiles.md](./20-proposer-attribution-and-voluntary-profiles.md)
- [21-overlap-and-duplicate-findings.md](./21-overlap-and-duplicate-findings.md)
