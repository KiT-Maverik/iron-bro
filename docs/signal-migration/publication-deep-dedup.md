# Publication deduplication: second-pass audit (2026-12-04)

## Scope

- Base: `develop` after the publication consolidation in PR #85.
- Importable entries: 372 (27 curated, 345 approved candidates).
- All 69,006 possible pairs compared using the stored seed metadata.
- Previous PR #85: 404 source entries reduced to 372 by removing 32 URL aliases.

## Results

- Exact and normalized URL duplicates remaining: **0**.
- Exact normalized-title duplicates remaining: **0**.
- Fuzzy-title candidate pairs with trigram Dice similarity at least 0.73: **61**.
- Independently confirmed new duplicates: **0**.
- Seed removals, signal-reference rewrites, and canonical slug changes: **0**.
- Importable records retained: **372**.

Every flagged pair and its disposition is recorded in
`docs/signal-migration/publication-fuzzy-pair-review.json`.

Of the 61 fuzzy pairs, 57 compare two distinct pages from Refactoring.Guru.
They refer to different refactoring operations, design patterns, or code smells.
The remaining four pairs also represent distinct sources:

- Cloudflare *Long-running agents* and OpenAI *Running agents*: different publisher guides.
- AWS Agentic AI Lens design principles and reliability design principles: different chapters.
- *AntiPatterns* (1998) and *SQL Antipatterns* (2010): different books and authors.
- OWASP MCP Security Cheat Sheet and OWASP RAG Security Cheat Sheet: different subjects.

A second, broader title-token and URL-path similarity pass surfaced related references
outside those 61. Examples include Next.js documentation versus its hands-on Learn
tutorial, TanStack Query guides versus TkDodo articles, and separate chapters of
Effective TypeScript. They are different publications and were not merged.

## Author attribution limitation

Only 8 of the 345 approved candidate entries explicitly contain an `authors` field.
The curated baseline contributes another 21 authored book entries.
Thus, only **29 of 372** canonical records have explicit author metadata.
Comparing authors is useful for investigating duplicate syndication, but an author
may publish multiple independent works. Shared authorship **alone is not identity**.

This audit did not fetch and verify the bylines or full body text of all external
pages. It cannot rule out republished articles with entirely different metadata.

## Identity safeguards

- Normalize host case, `www`, HTTP(S), trailing slashes, URL fragments, and tracking parameters.
- Preserve query parameters that distinguish content or document revisions.
- Identify same-title records from the same origin or attributed to the same author.
- Identify matching ISBN-13 book references across different storefronts.
- Retain separate editions, similar design patterns, and distinct source documents.
- Enforce these checks in the editorial catalog test suite.

The 19 metadata conflicts in `publication-consolidation.json` concern earlier
aliases of already-deduplicated URLs. They do not indicate 19 new canonical duplicates.

## Limitations and next investigation

The completed comparison is exhaustive over **stored metadata**, not over
live redirects and full external article text. A future content-verification audit
could enrich missing bylines, compare canonical page identifiers and redirects,
and then merge verified reprints only.

A genuine future merge must choose a stable canonical slug and update **every**
`supportingPublications` reference without losing source links. No such rewrite
was justified by this pass.
