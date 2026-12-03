# Read-only API for signals, categories and top selections

**Status:** Discussed feature; route examples not binding
**Scope:** Future Iron Bro site; documented idea, not an implementation request.

## Purpose

An external AI agent needs predictable compact access to one signal, an entire category, a technology-filtered selection or a Top 10 subset. This is the primary machine-consumption interface.

## Intended behavior

- Candidate operations: GET /api/signals/{id}, GET /api/signals?category=ci, GET /api/signals/top?limit=10, and GET /api/categories.
- Return stable IDs, concise summaries, applicable facets, detection and exception guidance, with full explanations on demand.
- Support category, language, framework, runtime or tool filters without assuming category and technology are identical.
- Clearly distinguish an editorial Top 10 from a statistically ranked Top 10 and disclose its basis.
- Include catalog revision/version; define invalid-selection and pagination behavior before implementation.

## Acceptance criteria if authorized

- A client requesting one signal does not receive the entire corpus.
- Responses never claim that a signal was checked or confirmed simply because the API served it.
- Different clients receive the same canonical content for a given version and filter.

## Open decisions and cautions

- Final paths, HTTP cache policy, authentication, rate limits and JSON schema remain undecided.
- A static hosting layer may satisfy most GET operations; a dedicated server is not automatically required.

## Related ideas

- [09-generated-indices-bundles-and-versions.md](./09-generated-indices-bundles-and-versions.md)
- [10-top-n-and-rankings.md](./10-top-n-and-rankings.md)
- [13-review-sessions-and-reviewid.md](./13-review-sessions-and-reviewid.md)
