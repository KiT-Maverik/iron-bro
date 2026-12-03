---
id: SBD-OB-001
name: 'Ephemeral Instance Logs Lack Required Audit Durability'
summary: 'Required audit events exist only in replaceable instance-local logs and may disappear before their mandated retention period.'
source: ai
basis: literature-derived
categories: ['observability', 'security', 'reliability']
supportingPublications:
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 10 §10.4, pp. 261–266; Ch. 13 §13.4.3, pp. 337–342'
      link: 'https://www.manning.com/books/secure-by-design'
reporter: null
---

# Ephemeral Instance Logs Lack Required Audit Durability

## Problem

A service promises business/security auditability but records consequential events only in local files on ephemeral instances, without verified collection, retention or recovery. When the node is replaced, its only event record may disappear. The issue requires an actual integrity/traceability requirement, not a universal preference for centralized logging.

## Consequences

- Privileged changes, financial events or incidents become impossible to reconstruct after a node restart.
- Rotation, disk failure or instance teardown erases the only trustworthy timeline.
- Locally mutable evidence may fail to meet required tamper-resistance.

## Detection

1. Establish which concrete events require an authoritative audit record, who must be able to retrieve it, and the applicable durability, integrity and retention obligations. Do not infer these obligations from the presence of ordinary debug logs.
2. Trace those events from their emission through stdout or local files, sidecars, collectors, queues and authoritative storage. Verify that the required category is actually collected, access-controlled, protected against unauthorized alteration and retained for the specified period.
3. Check whether audit, behavior and error logs are combined under a single short-lived retention policy. Where audit records must survive application decommissioning, verify the independent lifecycle of the retained copy. Separate streams are one option; enforceable per-category policies in shared infrastructure can be equivalent.
4. Test controlled instance replacement, local rotation and collector unavailability with synthetic events where safe. Check buffering, delivery acknowledgements, backpressure and recovery; merely configuring a remote destination does not demonstrate successful delivery.
5. Confirm the lack of an effective durable path for a required record before reporting. Local log output is not a defect where a working shipper and durable store already satisfy the contract. Distinguish missing emission (RI-OB-005) and confidentiality leakage (SE-004).

## Remediation

Provide a durable, access-controlled audit/log channel with a tested retention and delivery contract, such as reliable file forwarding, a managed collector, or a transactional audit store for high-assurance events. Use appropriate redaction and tamper resistance. Verify restart/loss behavior and do not require synchronous remote logging for every diagnostic message.

## Exceptions

Temporary debug logs without a durability promise are legitimate. Single-host persistent storage with validated backup/retention can suffice. A collector can preserve events even when an application writes to ephemeral local files; the particular logging product is not the issue.
