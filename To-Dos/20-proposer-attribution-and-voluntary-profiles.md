# Proposer attribution and optional contributor identity

**Status:** Agreed catalog convention; public profiles optional
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

We agreed that signal ownership in the original catalog uses human-versus-AI attribution, while the future contribution system might optionally recognize individual authors. These are separate concepts.

## Intended behavior

- Preserve source: human when the user proposed a signal or personally recognized an AI suggestion from real experience; otherwise source: ai.
- Keep the factual basis distinct: theoretical proposal, reported real-world experience and independently validated evidence are not interchangeable.
- If public contributor credit is added, make names, profiles and employer affiliation explicitly optional and consent-based.
- Do not infer identity, employer, repository or client from code examples or GitHub metadata.
- Allow a later correction of attribution with a traceable editorial explanation, without rewriting historical evidence.

## Acceptance criteria if approved

- The catalog's human/AI label does not suggest that an AI-originated idea is wrong or that a human-originated idea is proven.
- Public credit is never created by deanonymization or default disclosure.
- A user's experience confirmation can affect the agreed human/AI attribution without manufacturing an external incident record.

## Open decisions and cautions

- Identity model, pseudonyms, contributor recognition and reputation features are not designed.
- Do not overload source with author profile, trust score or popularity.

## Related ideas

- [18-community-signal-submissions.md](./18-community-signal-submissions.md)
- [19-contribution-triage-and-editorial-review.md](./19-contribution-triage-and-editorial-review.md)
