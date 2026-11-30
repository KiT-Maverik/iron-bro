# AI Anti-Patterns — Candidate Catalog

A working set of **177 candidate anti-patterns** discussed during project planning. Most entries are short descriptions; they have **not** all undergone deduplication or independent review.

## Layout

Each pattern has a category-scoped filename such as `ci/CI-001.md`, plus its earlier discussion identifier (`AP-010`). Both identifiers are stable; category scope is the primary home, while secondary categories and technology filters are metadata.

Categories: `architecture`, `ci`, `context`, `dependencies`, `documentation`, `frontend`, `github`, `mcp`, `security`, `skills`, `testing`, `tooling`, `types`.

## Incremental knowledge enrichment

The authoring contract is in [KNOWLEDGE-CONTRACT.md](KNOWLEDGE-CONTRACT.md). Expanded files contain YAML frontmatter (`id`, `legacyId`, `name`, `summary`, classification and provenance) and full **Description / Problem / Consequences / Detection / Remediation / Exceptions** sections.

Initial expanded examples:

- [Architecture: wildcard exports](architecture/AR-021.md)
- [Testing: interaction simulation](testing/TE-014.md)
- [Security: mass assignment](security/SE-011.md)
- [Skills: blind implementation](skills/SK-001.md)

Other entries remain valid short candidates. Do not equate expansion with independent verification. Ranking, audit sessions and user feedback belong in separate dynamic data storage rather than source Markdown.
