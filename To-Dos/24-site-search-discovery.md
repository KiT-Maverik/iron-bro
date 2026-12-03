# Search-engine and machine indexing resources

**Status:** Mentioned supporting option, not obligatory
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

If Iron Bro becomes a public site, ordinary discoverability and AI-oriented discovery need intentional navigation. sitemap.xml, robots.txt and llms.txt serve different purposes.

## Intended behavior

- Provide human-readable page titles, stable canonical URLs and navigable category/signal detail pages.
- Consider sitemap.xml for public URLs and robots.txt for crawler guidance, when deployment uses crawlable public pages.
- Keep agent-oriented llms.txt as a separate documentation/discovery aid, not a replacement for normal SEO mechanisms.
- Avoid including gated, private or sensitive resources in public indexes.
- Update discovery resources from the canonical site structure rather than maintaining divergent hand-edited URL lists.

## Acceptance criteria if approved

- Public links are valid, non-duplicated and do not expose private content.
- Metadata accurately represents pages as candidate review signals rather than independently proven defects.
- A future site can be indexed without building a dedicated LLM-powered crawler.

## Open decisions and cautions

- Hosting, locale strategy, crawler policies and whether additional machine discovery standards add value remain undecided.
- llms.txt is useful to consider but is not established as a mandatory web standard.

## Related ideas

- [01-human-catalog.md](./01-human-catalog.md)
- [02-agent-entry-pages.md](./02-agent-entry-pages.md)
- [11-llms-txt-discovery.md](./11-llms-txt-discovery.md)
