# Engineering Intelligence and aggregated data monetization

**Status:** Commercial opportunity discussed; no product, data sale, pricing or processing agreement approved.
**Scope:** Future Iron Bro platform. This is a research and product idea, not permission to collect or sell user data.

## Purpose and opportunity

If Iron Bro gains substantial adoption and users **voluntarily** report the outcomes of AI-assisted code reviews, aggregated observations could become a separate, potentially valuable product: **Engineering Intelligence**. Unlike a static list of proposed review signals, a sufficiently large and credible collection of outcomes may help measure which engineering risks occur, in which technical contexts, and how teams respond to them.

The hypothesis is that anonymized and statistically responsible **insights** may be monetizable. Large volume alone is **not** proof of economic value, scientific validity, legal permission to resell, or representative coverage. Raw reports about user repositories are **not** the proposed product.

## Potential products

- **Engineering quality benchmarks:** distributions of confirmed review findings by stack, environment or category, with clear sample sizes, time windows and selection limitations.
- **AI coding-tool quality intelligence:** trends in categories of problems found during AI-assisted work, if those categories can be substantiated without inferring AI authorship from mere tool use.
- **Signal effectiveness research:** which signals yield actionable, user-confirmed findings versus frequent false positives or intentionally accepted exceptions.
- **Trend reports:** changes in reported engineering practices over time, e.g. CI orchestration, TypeScript typing, dependencies, accessibility or agent workflow problems.
- **Aggregated analytics API and paid reports:** access to carefully reviewed summary metrics for enterprise engineering leaders, maintainers of developer tools, researchers or consultants.
- **Private benchmark services (optional):** a team may later choose to compare its own voluntarily supplied measurements with adequately anonymized peer cohorts; requires additional safeguards and user control.

These are candidate offerings, **not** approved features or claims of existing demand.

## Data needed for defensible analytics

- Stable signal ID and catalog revision.
- Explicit distinction among **served**, **actually checked**, **potentially detected**, **user-confirmed**, **rejected/false positive**, **deferred**, **intentionally retained**, and **fixed**.
- Known technical applicability facets, **only if voluntarily provided and reliably determined** (e.g. language, framework, runtime or tooling); no secret repository metadata.
- Submission/report timestamp or coarse time bucket for trends, with an appropriate retention policy.
- Optional non-identifying review/session correlation solely for deduplication and denominator tracking.
- Enough aggregate counts to calculate rates with meaningful denominators and sampling limitations.

**Interpretation:** an agent finding is a suspicion, a user confirmation is a higher-confidence report but not independently verified ground truth, and a missing report is **not** a clean scan.

## Product and pricing hypotheses

- Retain a usable free knowledge catalog and basic agent access to encourage adoption.
- Explore charging for **aggregate, validated analytic products**, such as industry reports, historical trends, advanced filters, benchmark dashboards or a commercial analytics API.
- Keep the model compatible with agents running under the user's own ChatGPT/Codex/Claude or local tool subscriptions; Iron Bro need not host expensive LLM inference.
- Validate whether a real buyer would pay for these summaries **before** investing in enterprise sales or metering.
- Distinguish revenue from curated knowledge and tools (see To-Do 23) from revenue based on ethically collected aggregate outcomes (this idea).

## Trust, legality and privacy requirements

- **Specific informed opt-in before collection and commercial reuse.** Free access must not silently authorize selling or licensing information derived from a user's review.
- User-visible report preview and strict data minimization; do **not** collect or resell source code, snippets, private repository identifiers, file paths, company identities, credentials or complete logs by default.
- Prefer selling aggregate **insights**, not user-level records or a downloadable raw event dataset.
- Guard against re-identification through rare technology combinations, tiny cohorts, time correlations and repeated queries. Consider publication thresholds, coarser grouping, query limits or stronger privacy techniques as warranted by a future threat assessment.
- Explicitly define permitted uses, retention, deletion, opt-out and withdrawal handling, downstream license limits and whether historical aggregate outputs can be revoked.
- Review applicable privacy and data-protection law and contractual rights **before** commercial collection. A dataset lacking names is not necessarily anonymous.
- Clearly disclose conflicts of interest: revenue incentives must not pressure Iron Bro to manufacture findings, increase severity ratings or misrepresent AI-generated suspicions as confirmed defects.

## Data-quality and analytics safeguards

- Publish checked-count denominators and the observation period; never rank signals by raw report counts alone when exposure differs.
- Make missing and self-selected reports explicit; a paid benchmark derived from opt-in users is not automatically representative of all software projects.
- Reduce duplicate, bot-generated or deliberately fabricated reports, including repeated reviewId submissions.
- Distinguish confirmation quality, trust level and 'fixed' claims; avoid unsupported claims about an agent or coding model causing a defect.
- Version methodologies and catalog definitions so historical trend changes are not confused with revised signal wording.
- Apply uncertainty or minimum-sample thresholds rather than marketing precise percentages from tiny cohorts.

## Acceptance criteria if this idea is later approved

- A proposed paid aggregate report can be reproduced from documented permitted data, a documented methodology and a catalog version.
- Users can use the signal catalog and code-review prompts without agreeing to analytics data resale.
- Data contribution and **commercial** use are explicitly disclosed, separable from merely running a review, and reflect actual user authorization.
- Reported rates distinguish checked signals from served signals and unconfirmed suspicions from user-confirmed findings.
- A publication review verifies that the output is not reasonably identifying, sensitive, misleading or based on an insufficient cohort.
- Early customer discovery demonstrates a real commercial use case before building a large analytics platform.

## Open decisions and research questions

- Who is the first customer: AI coding tool providers, enterprise engineering leadership, consultancies, academic researchers or developer tooling platforms?
- Which metric is credibly useful and not easily gamed: confirmed issue rate, actionability, accepted exceptions, fix completion or trend direction?
- What level of aggregation and minimum population provides sufficient privacy and statistical stability?
- What attribution and legal rights must contributors grant for commercial aggregate research?
- Which analytics capabilities should remain public to build trust, and which may justify paid access?
- How to handle withdrawal/deletion requests in already released aggregated reports?
- Does real opt-in reporting yield enough volume and quality to justify the expense of collection, quality control and compliance?
- The underlying database and hosted deployment (PostgreSQL/Neon etc.) are architectural options, not a decision to implement this feature.

## Related ideas

- [10. Top-N and rankings](./10-top-n-and-rankings.md)
- [13. Review sessions and reviewId](./13-review-sessions-and-reviewid.md)
- [14. Voluntary review report API](./14-voluntary-review-report-api.md)
- [15. Signal statistics dashboard](./15-signal-statistics-dashboard.md)
- [16. Exposure bias and duplicate-report safeguards](./16-exposure-bias-and-report-deduplication.md)
- [17. Consent, privacy and minimization](./17-consent-privacy-and-minimization.md)
- [23. Public, private and commercial distribution](./23-public-private-and-commercial-distribution.md)
