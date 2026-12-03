---
id: DDIA-029
name: 'Processing-Time Windows Misstate Event-Time Activity'
summary: "A stream aggregation measures when delayed events were consumed rather than when their activities occurred, contradicting the metric's time semantics during backlog and replay."
source: ai
basis: literature-derived
categories: ['data-engineering', 'observability', 'reliability']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Processing Streams; Reasoning about time; Event time versus processing time, printed pp. 452–454 (Figure 11-7)'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Processing-Time Windows Misstate Event-Time Activity

## Problem

A stream analytics job assigns events to rate, count or trend windows using the processing machine's receive/processing timestamp, although the reported metric promises when the source actions happened. Retries, consumer restarts, backfills and broker delays reassign past events into the current window, creating false spikes and gaps.

## Consequences

- Operational alerts and historical analytics report artificial surges or idle intervals during routine recovery.
- Reprocessing identical source events at a different speed changes past results and can trigger wrong business decisions.

## Detection

- Identify the semantic time axis promised by the metric and trace its window timestamp extractor, ingestion timestamps, event timestamps and watermark assignment.
- Pause a consumer for a known interval, then replay a steady-rate event sequence at high speed; compare produced windows against the source event timestamps, as in Figure 11-7.
- Check whether the application intentionally measures processing load or arrival rate; processing-time metrics can be correct for that different question.

## Remediation

- Choose event-time windows using a validated event timestamp (with explicit timezone/unit and trust assumptions), then define lateness/watermark handling.
- Expose processing-time or ingestion-time measurements as distinct, accurately named metrics when useful; test pause/replay effects.

## Exceptions

- A processing-latency dashboard should use processing/ingestion time, not historical event time.
- A strictly real-time stream with proven negligible lag may intentionally use processing-time windows when the stated accuracy tolerance permits it.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Processing Streams; Reasoning about time; Event time versus processing time, printed pp. 452–454 (Figure 11-7)](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — chapter section and page numbers refer to the supplied 2016 early-release PDF, not the final 2017 edition.
