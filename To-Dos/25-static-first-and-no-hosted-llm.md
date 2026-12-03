# Static-first delivery and user-side agent execution

**Status:** Discussed architecture preference; infrastructure undecided
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

Our proposed review workflow does not require Iron Bro to run a paid LLM over third-party source code. A site can publish curated review knowledge while an agent working in the user's existing environment performs the inspection.

## Intended behavior

- Keep canonical Markdown and derived read-only resources independent of a hosted AI inference service.
- Prefer static pages and build-generated indexes for the read-mostly knowledge layer where practical.
- Add a dynamic backend only for capabilities that genuinely require writes, sessions, voluntary feedback or moderated submissions.
- Make 'Copy prompt' and read-only API useful without a user account or service-side code upload.
- Separate decisions about hosting, observability, maintenance and costs from the knowledge-capture work.

## Acceptance criteria if approved

- A person can use the catalog and prompts even when optional reporting infrastructure is offline.
- No user source code is sent to an Iron Bro LLM by default; no such server-side scanning is assumed.
- Canonical Markdown remains usable without the future web application.

## Open decisions and cautions

- Exact framework, deployment provider, whether read endpoints are static or server-rendered, and operational budget are not chosen.
- A future hosted AI review feature would require a new explicit scope and privacy assessment.

## Related ideas

- [01-human-catalog.md](./01-human-catalog.md)
- [08-read-only-signal-api.md](./08-read-only-signal-api.md)
- [09-generated-indices-bundles-and-versions.md](./09-generated-indices-bundles-and-versions.md)
- [17-consent-privacy-and-minimization.md](./17-consent-privacy-and-minimization.md)
