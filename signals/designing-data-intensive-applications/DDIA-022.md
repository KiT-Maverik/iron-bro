---
id: DDIA-022
name: 'Consumers Observe Partially Produced Batch Results'
summary: 'A batch workflow publishes or points readers at output files before all required tasks complete, allowing a failed run to expose a partial result as complete.'
source: ai
basis: literature-derived
categories: ['data-engineering', 'reliability', 'backend']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 10 — MapReduce job execution; The output of batch workflows and Philosophy of batch process outputs, printed pp. 387–390 and 398–402'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Consumers Observe Partially Produced Batch Results

## Problem

A multi-stage data or index-building job writes into a dataset path that downstream readers treat as a completed version. If some tasks fail or are retried, readers can consume a mixture of old and new partitions or a truncated result without an explicit job-complete publication boundary.

## Consequences

- Search indexes, exports, reports or materialized views can appear valid while records are missing or inconsistent.
- Recovery may overwrite a good published dataset with a partially written replacement.

## Detection

- Trace task output paths, success markers/manifests, job dependency configuration and downstream read-side version resolution.
- Kill an output writer after only some partitions finish; verify whether consumer-facing pointers expose the incomplete attempt or continue to reference the previous successful version.
- Check whether the orchestrator/storage format already supplies atomic table snapshots, job commit protocols or rollback of failed task output.

## Remediation

- Write to immutable, run-specific staging locations; validate the complete output and publish a stable manifest/pointer or transactional table version only on successful completion.
- Keep previous usable versions for rollback, make retries safe and ensure downstream stages wait for a validated completion signal.

## Exceptions

- A deliberately streaming/incremental dataset explicitly permits intermediate visibility and has a different correctness contract.
- Systems with proven atomic commit for generated artifacts satisfy this requirement without custom staging logic.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 10 — MapReduce job execution; The output of batch workflows and Philosophy of batch process outputs, printed pp. 387–390 and 398–402](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
