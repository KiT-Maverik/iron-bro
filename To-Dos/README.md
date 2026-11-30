# Iron Bro — Future website and API ideas

This directory is **a record of ideas discussed in the conversation**, not a prioritized implementation backlog. There are **27 separate idea files**. Each captures its purpose, proposed behavior, acceptance checks *if later approved*, and unresolved choices. Some items are firm interpretive/privacy principles; most are options, **not build instructions**.

**Current phase:** maintain the 177 candidate Review Signals as Markdown in [../antipatterns/](../antipatterns/). No website, API, MCP server, background statistics collection, payment system or hosted LLM is authorized by the existence of these notes.

## Human browsing, selection and prompts

- [01. Human-readable signal catalog](01-human-catalog.md)
- [02. Agent-oriented entry and navigation](02-agent-entry-pages.md)
- [03. Individual signal detail pages](03-signal-detail-pages.md)
- [04. Independent category and technology filters](04-independent-technology-filters.md)
- [05. Copy review prompts](05-copy-review-prompts.md)
- [06. Context-aware prompt composition](06-prompt-composition.md)
- [07. Optional feedback invitation in prompts](07-optional-feedback-in-prompts.md)

## API, delivery and agent integrations

- [08. Read-only signal API](08-read-only-signal-api.md)
- [09. Generated indexes, bundles and catalog versioning](09-generated-indices-bundles-and-versions.md)
- [10. Top-N selections and rankings](10-top-n-and-rankings.md)
- [11. llms.txt discovery](11-llms-txt-discovery.md)
- [12. Skills and MCP integrations](12-skills-mcp-integrations.md)

## Review telemetry and statistics — opt in only

- [13. Review sessions and reviewId](13-review-sessions-and-reviewid.md)
- [14. Voluntary review-result API](14-voluntary-review-report-api.md)
- [15. Signal statistics dashboard](15-signal-statistics-dashboard.md)
- [16. Exposure-bias and duplicate-report safeguards](16-exposure-bias-and-report-deduplication.md)
- [17. Consent, privacy and data minimization](17-consent-privacy-and-minimization.md)

## Editorial and business choices

- [18. Community signal submissions](18-community-signal-submissions.md)
- [19. Contribution triage and editorial review](19-contribution-triage-and-editorial-review.md)
- [20. Attribution and optional contributor profiles](20-proposer-attribution-and-voluntary-profiles.md)
- [21. General versus specialized signals, duplicate findings](21-overlap-and-duplicate-findings.md)
- [22. User-owned remediation decisions](22-user-owned-remediation-decisions.md)
- [23. Public, private and commercial options](23-public-private-and-commercial-distribution.md)
- [27. Engineering Intelligence and aggregate-data monetization](27-engineering-intelligence-and-data-monetization.md)

## Delivery and review quality

- [24. Search and machine indexing resources](24-site-search-discovery.md)
- [25. Static-first delivery and user-side execution](25-static-first-and-no-hosted-llm.md)
- [26. Independent review prompt neutrality](26-independent-review-prompt-neutrality.md)

## Established boundaries

- **A signal is a lead, not a confirmed defect.** Project-specific exceptions matter; the user decides whether to fix.
- A **served signal** is not necessarily a **checked signal**, and a check is not necessarily a **confirmed finding**.
- Feedback is **opt-in** and should minimize data. Do not transmit private code or identifiable repository details by default.
- A general and specialized signal can coexist, but the same underlying defect should not become multiple independent findings without justification.
- The exact API routes, ranking formula, business model, site stack, release schedule and whether an llms.txt file is supported by target agents remain open. Example routes in the notes are **illustrations, not commitments**.
- Continue to keep each idea in its own file so future decisions or implementation work can target one concern without silently authorizing the others.

For original project discussion context, consult [../PROJECT-NOTES.md](../PROJECT-NOTES.md).