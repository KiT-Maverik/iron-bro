# Deep publication deduplication audit — 2026-12-04

## Scope and baseline

- Base: develop, following the merged publication consolidation in PR #85.
- Importable bibliography: **372 records** = 27 curated baseline publications + 345 approved candidates.
- Exhaustive pairwise seed-metadata comparison: **69,006 record pairs**.
- Identity evidence: source URL, normalized URL, title, normalized title, type, year, credited authors, and source path.
- Historical PR #85 deduplication already reduced 404 source entries to 372 canonical entries by consolidating 32 aliases in 29 exact-URL groups. Those 32 removals are NOT attributable to this PR.

## Second-pass results

| Check | Result |
| --- | ---: |
| Additional duplicate normalized URLs | 0 |
| Additional identical normalized titles | 0 |
| Fuzzy title pairs at trigram Dice similarity >= 0.73 | 61 |
| Additional confirmed publication duplicates | **0** |
| New canonical slug remappings or signal reference rewrites | **0** |
| Importable bibliography after this audit | **372** |

The fuzzy-title candidates were reviewed by comparing their distinct titles and source paths. They are separate documents, techniques, editions, or publishers and must NOT be blindly combined. Examples:

- Refactoring.Guru: *Change Reference to Value* vs. *Change Value to Reference* — opposite refactorings.
- Refactoring.Guru: *Change Bidirectional Association to Unidirectional* vs. its reverse — different transformations.
- Refactoring.Guru: *Template Method* design pattern vs. *Form Template Method* refactoring — separate topics.
- AWS Agentic AI Lens: general *design principles* vs. *Reliability design principles* — distinct pages.
- Cloudflare *Long-running agents* vs. OpenAI *Running agents* — unrelated providers and documentation.
- *AntiPatterns* vs. *SQL Antipatterns* — different books.
- OWASP *MCP Security Cheat Sheet* vs. *RAG Security Cheat Sheet* — separate cheat sheets.

The original publication-consolidation.json documents 19 disagreements in title metadata across earlier exact-URL aliases. Those represent alternative titles/attributions of already-consolidated sources, not 19 remaining duplicates. The historical consolidation report is intentionally unchanged.

## Preventive validation

The new identity helpers and editorial-catalog test:

- Check canonical URL equality independently of publication type, normalizing HTTP(S), www, trailing slashes, fragment identifiers, query ordering, and known tracking parameters.
- Preserve content- and version-significant query parameters; two YouTube videos or API versions must not collapse.
- Detect identical normalized titles on the same origin or with a matching credited author (but do not conflate explicitly different years).
- Detect identical ISBN-13 identifiers even when book URLs use different domains or stores.
- Keep distinct book editions, reversed operations, and independently authored sources separate.
- Execute through the existing db-migrations test discovery; no database is needed.

## Boundaries

This was an exhaustive **metadata-level** examination of the 372 importable seeds. It is not a redirect crawl or line-by-line comparison of every publisher page. A reprint with a wholly different title, URL, and attribution could require further content-level source verification. The result therefore means **zero additional duplicates confirmed by this audit**, not a claim that semantically identical documents are mathematically impossible.

No signal citations or seeds were altered, because there was no safely justified additional merge. Should a future audit find a true duplicate, all existing supportingPublications references must be remapped to the chosen canonical slug without dropping any link.
