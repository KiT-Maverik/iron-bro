# Individual signal detail pages

**Status:** Discussed feature; design not approved
**Scope:** Future Iron Bro site; documented idea, not an implementation request.

## Purpose

A single signal needs an unambiguous place where people can see what it means, how to investigate it, and when it does not apply.

## Intended behavior

- Show stable signal ID, name, summary, applicable categories and known technology facets.
- Render Problem, Consequences, Detection, Remediation, Exceptions and source context when available; omit empty Description instead of duplicating summary.
- Distinguish a suspicious code smell from a confirmed project defect and an intentionally accepted exception.
- Offer a copyable prompt specifically about this signal and links to related broader or specialized topics only when editorially justified.
- If reported statistics are displayed, disclose the denominator, window and limits of opt-in sampling.

## Acceptance criteria if authorized

- The reader can decide whether the signal is applicable without being instructed to refactor automatically.
- The page does not invent severity scores, real-world prevalence, or code examples unsupported by source.
- The corresponding agent resource contains the same substantive definition.

## Open decisions and cautions

- Exact canonical URLs, code sample format and translation scope remain open.
- Cross-links must not create duplicate findings for one root cause.

## Related ideas

- [05-copy-review-prompts.md](./05-copy-review-prompts.md)
- [15-signal-statistics-dashboard.md](./15-signal-statistics-dashboard.md)
- [21-overlap-and-duplicate-findings.md](./21-overlap-and-duplicate-findings.md)
