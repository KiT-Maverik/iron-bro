# Top-N signal selections and rankings

**Status:** Discussed feature; ranking formula undecided
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

People and agents may prefer a bounded set of signals, such as the top 10 CI issues, over all categories. A Top 10 list is useful only when the meaning of 'top' is clear.

## Intended behavior

- Allow request parameters such as category=ci and limit=10; possibly restrict by framework or tooling.
- Distinguish a curated editorial list from a ranking calculated from opt-in aggregate review statistics.
- Show why an item is included: editorial priority, measured prevalence among actually checked signals, or another declared metric.
- Consider all-time and rolling windows (for example 10-day or annual views) without claiming they already exist.
- Avoid implying that popular signals are universally higher severity or that a missing signal is safe.

## Acceptance criteria if approved

- An agent requesting Top 10 receives exactly the number selected when sufficient relevant entries exist, with reproducible IDs.
- The endpoint or page describes ranking basis, time window and selection limitations.
- Unreported checks are never silently treated as negative results.

## Open decisions and cautions

- Which ranking formula, minimum sample size, tie-breaking and editorial curation rules should apply?
- Can a Top N list be meaningful before real feedback data exists? A curated default is possible but must be labeled.

## Related ideas

- [08-read-only-signal-api.md](./08-read-only-signal-api.md)
- [15-signal-statistics-dashboard.md](./15-signal-statistics-dashboard.md)
- [16-exposure-bias-and-report-deduplication.md](./16-exposure-bias-and-report-deduplication.md)
