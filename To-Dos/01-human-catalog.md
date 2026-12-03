# Human-readable signal catalog

**Status:** Discussed feature; design not approved
**Scope:** Future Iron Bro site; documented idea, not an implementation request.

## Purpose

People need a browsable library of engineering review signals rather than a raw directory of Markdown files. This is primarily a knowledge and decision-support experience, not a defect scanner.

## Intended behavior

- Provide category landing pages, search, concise signal summaries, and links to detailed explanations.
- Show applicability filters and practical examples without representing every candidate as a proven defect.
- Include discovery of useful selections such as CI, Testing or TypeScript signals, with clear counts and selection criteria.
- Make optional actions visible: copy a review prompt, inspect evidence/exception guidance, and view trustworthy statistics when available.

## Acceptance criteria if authorized

- A person can reach an individual signal and understand why it might warrant investigation without reading a repository file.
- A consciously accepted design choice is not presented as automatically wrong.
- Human pages derive from the same canonical signal content as the agent resources.

## Open decisions and cautions

- Visual design, search implementation and hosting stack were not decided.
- It is not yet decided which statistics or contribution features would appear in a first release.

## Related ideas

- [03-signal-detail-pages.md](./03-signal-detail-pages.md)
- [04-independent-technology-filters.md](./04-independent-technology-filters.md)
- [05-copy-review-prompts.md](./05-copy-review-prompts.md)
