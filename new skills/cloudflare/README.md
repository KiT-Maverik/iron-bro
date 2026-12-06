# Cloudflare skills — unregistered candidate review

- Source: [cloudflare/skills at pinned SHA](https://github.com/cloudflare/skills/tree/47dfc2ce969bf62acf8bc231198ade4bb02712e0)
- Primary `SKILL.md` files inspected: **24/24**; selected references: **15**.
- Draft candidates: **26** in [candidates/](candidates/); supporting pinned sources: **13** in [publications.ts](publications.ts).
- [SOURCE-COVERAGE.md](SOURCE-COVERAGE.md) documents each source skill and license; [REVIEW.md](REVIEW.md) explains evidence, overlaps and unverified integration gates.
- [signal-set.ts](signal-set.ts) is a proposal, not a live set registration. The integration reviewer, not this source author, performs cross-source/catalog deduplication and accept/reject decisions.

## Repeatable validation (integration workspace)

After dependencies and generated DB schemas are present, run:

```sh
npm exec -- tsc --noEmit -p 'new skills/cloudflare/tsconfig.json'
npm exec -- tsx 'new skills/cloudflare/validate.ts'
```

These commands validate source-local candidate types and the real authoring/publication Zod contracts. They have not been run in the connector-only review environment; see [REVIEW.md](REVIEW.md) for verified structural checks and remaining integration gates.
