# Generated indexes, review bundles and catalog versioning

**Status:** Discussed architecture; implementation open
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

A single Markdown source must serve people and machines consistently, without two manually maintained knowledge bases. Agents need compact views and repeatable versions.

## Intended behavior

- Generate a minimal index of stable IDs, titles, summaries, categories and known technology facets from canonical Markdown.
- Provide full machine-readable signal definitions separately; selectively generate category- or technology-specific bundles when justified by retrieval cost.
- Include a stable catalog version or content digest in served bundles, prompts and optional reports.
- Keep legacy AP identifiers as historical aliases, not as separate new signals.
- Define behavior when a signal is renamed, refined, retired or specialized without silently reassigning IDs.

## Acceptance criteria if approved

- Changing the source updates all derived representations without manual data duplication.
- An old review report can identify the catalog version that was served.
- A source-only edit does not require maintaining a parallel hand-authored JSON copy.

## Open decisions and cautions

- Whether output is JSON, Markdown, YAML or a combination requires cost/compatibility evaluation.
- No generator or build pipeline has been commissioned yet.

## Related ideas

- [04-independent-technology-filters.md](./04-independent-technology-filters.md)
- [08-read-only-signal-api.md](./08-read-only-signal-api.md)
- [13-review-sessions-and-reviewid.md](./13-review-sessions-and-reviewid.md)
