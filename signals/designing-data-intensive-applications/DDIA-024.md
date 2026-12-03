---
id: DDIA-024
name: 'Skewed Grouping Key Serializes Distributed Batch Completion'
summary: "A distributed grouping or reduce stage sends a disproportionate share of records to one worker, making the job's completion time depend on that straggler."
source: ai
basis: literature-derived
categories: ['data-engineering', 'performance']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 10 — Reduce-side joins and grouping; Handling skew, printed pp. 393–396'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Skewed Grouping Key Serializes Distributed Batch Completion

## Problem

A batch job partitions work by group or join key, assuming similar per-key cardinalities. A heavy hitter collects vastly more input than other reducers, and all downstream stages wait for the slowest reducer even if the cluster is mostly idle.

## Consequences

- The wall-clock duration and memory pressure of the single reducer dominates an otherwise parallel job.
- Backlogs can accumulate and repeated retries can keep failing on the same overloaded key.

## Detection

- Inspect partitioner/reducer grouping keys and input key-frequency distribution at representative scale; compare per-task processed rows, bytes and run time.
- Verify that poor parallelism is attributable to hot-key skew, not insufficient partitions, global I/O or an intentionally serialized operation.
- Keep distinct from DDIA-013's interactive single-entity shard hotspot; the diagnostic surface here is offline reducer partitioning and stage completion.

## Remediation

- Use heavy-hitter-aware partitioning, salted intermediate keys with a later aggregation, skew-aware joins or splitting of associative/commutative work as appropriate.
- For relational joins, confirm that splitting a key retains all required matches and does not lose one-to-many multiplicity.

## Exceptions

- Non-associative group logic or strict per-key ordering may constrain safe splitting.
- Small data volumes or intentionally singular expensive groups may not justify a more complex repartitioning strategy.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 10 — Reduce-side joins and grouping; Handling skew, printed pp. 393–396](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
