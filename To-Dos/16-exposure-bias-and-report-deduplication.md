# Exposure bias, counting discipline and duplicate report safeguards

**Status:** Discussed analytic constraints; methods undecided
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

A signal served often naturally receives more reports. Top lists and rates can mislead if we count deliveries, partial checks and repeated submissions as equally strong evidence.

## Intended behavior

- Define separate counters for signals selected/served, actually checked, suspected, human-confirmed, rejected, fixed and no-response.
- Track report eligibility by catalog version and optional session identity so the same event is not counted repeatedly.
- Publish denominators and reporting-window definitions; do not rank only by raw findings when exposure varies dramatically.
- Treat self-selected reporting and unverified agent claims as biases, not neutral measurements.
- Avoid creating a '100% clean' result from silence, failed reports or sessions where the agent never checked selected signals.

## Acceptance criteria if approved

- An API consumer cannot submit the same report repeatedly and inflate public totals unchecked.
- A reported discovery rate is based on an explicit relevant denominator and labels missing data.
- Any top list explains whether it is editorial or computed and how selection bias may affect it.

## Open decisions and cautions

- Deduplication keys, retention and rate calculation should be designed with privacy constraints.
- This alone cannot remove all selection bias; more complex statistical adjustment would need evidence and expert review.

## Related ideas

- [10-top-n-and-rankings.md](./10-top-n-and-rankings.md)
- [13-review-sessions-and-reviewid.md](./13-review-sessions-and-reviewid.md)
- [15-signal-statistics-dashboard.md](./15-signal-statistics-dashboard.md)
