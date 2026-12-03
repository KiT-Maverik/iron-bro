# Signal statistics dashboard for people and agents

**Status:** Discussed feature; metrics require validation
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

We wanted visibility into which signals are checked, found, confirmed, rejected and fixed, so the knowledge base can be improved from voluntary real-world use rather than only editorial intuition.

## Intended behavior

- Per signal, consider showing served count, checked count, potential detections, user confirmations, false positives, fixes, consciously accepted exceptions and unreported sessions.
- Display the observation window and minimum available sample size alongside rates.
- Support category-level aggregates and trends when enough ethically collected data exists.
- Explain clearly that counts reflect opt-in reports, not an unbiased population of all repositories.
- Keep contributor origin (human vs AI) separate from empirical occurrence and utility statistics.

## Acceptance criteria if approved

- A chart never describes 'number of bugs' when the underlying data are agent suspicions.
- Rates use checked signals as denominator when appropriate, with explicit treatment of missing reports.
- Users can see why figures are partial or statistically inconclusive.

## Open decisions and cautions

- No exact visualization, statistical threshold, sampling method or popularity metric has been approved.
- A first product version might show no statistics until enough reliable data exists.

## Related ideas

- [10-top-n-and-rankings.md](./10-top-n-and-rankings.md)
- [14-voluntary-review-report-api.md](./14-voluntary-review-report-api.md)
- [16-exposure-bias-and-report-deduplication.md](./16-exposure-bias-and-report-deduplication.md)
- [27. Engineering Intelligence and aggregate-data monetization](./27-engineering-intelligence-and-data-monetization.md)
