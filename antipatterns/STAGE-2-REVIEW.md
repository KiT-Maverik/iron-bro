# Stage 2 — Category and technology applicability audit

Scope: classify all 177 conversation-derived candidates, **without changing their titles, descriptions, detection guidance, provenance, or evidence**.

## Interpretation

- The primary category follows the file directory and remains stable.
- Secondary `categories` identify additional relevant review lenses; they do not create duplicate anti-patterns.
- `applicability.languages: agnostic` / `frameworks: agnostic` denotes that the principle does not intrinsically require a specific language/framework. It **does not mean** every repository contains the relevant context (e.g. UI, CI, or external dependencies).
- Specific named technology facets are set only where justified by the discussed rule. React hooks effects and memoization are React-specific; package exports are associated with TypeScript/JavaScript and npm.
- Missing facet = not established, not automatically applicable. Do not invent `tooling`, `runtimes`, or `agentEnvironments` values merely to fill fields.
- Framework categorization is independent of language. Cross-category retrieval should select an applicable review domain **and** relevant stack facets.

## Notes

These are **editorial classifications**, not detection results or peer-reviewed facts. The catalog remains a memory of our discussed candidates, not a verified pattern registry.

## Stage 2 review outcome

- Reviewed all 177 unique records.
- All 177 retain their primary category.
- Secondary categories are assigned only for intelligible overlapping domains.
- Unknown technology applicability is intentionally omitted.
- No source code, API, index, workflow, or validation machinery added.

A later independent review can refine category memberships without renumbering IDs.
