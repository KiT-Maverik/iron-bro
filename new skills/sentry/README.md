# Sentry Skills — integration-reviewed source candidates

Original [getsentry/skills pinned repository](https://github.com/getsentry/skills/tree/a582c51ee29d0f35e6ac321340796f77d43da733), Apache-2.0 with separately attributed OWASP-derived reference material.

From 20 extracted signal hypotheses, **11 remain NEW**, **3 were DUPLICATE**, **6 ENRICHED existing canonicals**. Nine redundant candidates were physically deleted; all source citations are linked to the canonical slugs in curator staging.

- `candidates/`: 11 reviewed TypeScript seeds using `recommendations`.
- `publications.ts`: eight verified pinned Sentry SKILL.md publications.
- `REVIEW.md`: original evidence map plus final mapping of all 20 candidates.
- `SOURCE-COVERAGE.md` and `SOURCE-REVIEW.json`: all 31 primary SKILL.md files screened; 18 relevant reference files inspected; secondary materials not fully read.
- `signal-set.ts`: unregistered proposals `company-sentry` and `sentry-engineering-skill-signals`. These are not valid DB set memberships yet.
- `curator-handoff/`: 40 source-local reviewed JSON operations and manifest, not the Git-ignored local MCP pending queue.

No PostgreSQL read, preview, migration or apply was performed. TypeScript compilation and runtime Zod tests were unavailable without a local repository checkout with dependencies; structural and association checks are separate from those tests. Integration PR #160 remains open.
