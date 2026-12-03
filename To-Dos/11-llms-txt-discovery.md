# llms.txt and agent resource discovery

**Status:** Discussed low-cost option, not a mandatory standard
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

We discussed a well-known text entrypoint to help AI agents find the site structure and machine-consumable signal resources, rather than guessing from human navigation.

## Intended behavior

- Publish /llms.txt with a short site description, important documentation links and canonical paths to catalogs, category resources and API/agent interfaces that actually exist.
- Keep link targets accurate and compact; consider an optional longer llms-full.txt or Markdown index only if useful.
- Explain how to retrieve one signal or a scoped bundle and the principle that signals are leads rather than automatic defects.
- Coordinate with normal discoverability mechanisms such as sitemap.xml and robots.txt rather than treating llms.txt as SEO infrastructure.
- Do not claim that all AI agents will discover or honor the file automatically.

## Acceptance criteria if approved

- The file has working links and no nonexistent example APIs.
- Human and agent documentation share one canonical source.
- Its presence is helpful but not a blocking prerequisite if deployment requirements differ.

## Open decisions and cautions

- Which agents honor llms.txt in the target use cases, and does it improve actual retrieval?
- Final location and content layout should be tested against deployed site navigation.

## Related ideas

- [02-agent-entry-pages.md](./02-agent-entry-pages.md)
- [08-read-only-signal-api.md](./08-read-only-signal-api.md)
- [24-site-search-discovery.md](./24-site-search-discovery.md)
