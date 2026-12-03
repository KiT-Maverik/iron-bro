---
id: DDIA-034
name: 'Independent Event Consumers Accidentally Share Work-Queue Delivery'
summary: 'Two independently required downstream functions are configured as competing consumers of the same work queue or consumer group, so each receives only a subset instead of every event.'
source: ai
basis: literature-derived
categories: ['backend', 'data-engineering', 'architecture']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Transmitting Event Streams; Multiple consumers; Load balancing and fan-out, printed pp. 430–432 (Figure 11-1)'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Independent Event Consumers Accidentally Share Work-Queue Delivery

## Problem

A system needs separate business capabilities to observe every published event, such as search indexing and billing audit, but both are attached to a broker subscription whose consumer-group or work-queue semantics distribute each event to only one worker. The configuration confuses parallel workers within one logical consumer with independent fan-out subscriptions.

## Consequences

- Each downstream view or required side effect permanently misses events routed to the other consumer, even though the broker reports successful processing.
- Adding a new independent consumer unexpectedly steals work from existing subscribers.

## Detection

- Identify which logical functions must see every event versus which worker instances merely share one function's workload. Trace queue bindings, subscription names, group IDs and broker delivery mode.
- Publish a uniquely identifiable test event and verify each independent function receives it, while multiple replicas of the same function may legitimately divide it.
- Check whether the broker configuration already creates independent fan-out subscriptions even if application code shares a common topic name; sharing a topic alone is not a defect.

## Remediation

- Give every independently required consumer function an independent subscription/group or correctly bound queue, while allowing replicas of that function to share its own work partition.
- Test full fan-out and independent recovery after adding or redeploying subscriber groups; ensure retention supports late subscribers where required.

## Exceptions

- Competing consumers within a single logical processing stage are the intended and efficient load-balancing pattern.
- Some events require exactly one downstream executor, in which case independent fan-out would introduce duplicate work.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Transmitting Event Streams; Multiple consumers; Load balancing and fan-out, printed pp. 430–432 (Figure 11-1)](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — page numbers correspond to the supplied 2016 early release, not the final 2017 edition.
