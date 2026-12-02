---
id: SBD-OB-001
name: "Ephemeral Instance Logs Are the Only Durable Audit Evidence"
summary: "Critical events exist only in replaceable instance-local logs without a verified durable collection and retention path."
source: ai
basis: literature-derived
categories: ["observability", "security", "reliability"]
supportingPublications:
  - title: "Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 10 §10.4, pp. 261–266; Ch. 13 §13.4.3, pp. 337–342"
    link: "https://www.manning.com/books/secure-by-design"
reporter: null
---

# Ephemeral Instance Logs Are the Only Durable Audit Evidence

## Problem
A service promises business/security auditability but records consequential events only in local files on ephemeral instances, without verified collection, retention or recovery. When the node is replaced, its only event record may disappear. The issue requires an actual integrity/traceability requirement, not a universal preference for centralized logging.

## Consequences
- Privileged changes, financial events or incidents become impossible to reconstruct after a node restart.
- Rotation, disk failure or instance teardown erases the only trustworthy timeline.
- Locally mutable evidence may fail to meet required tamper-resistance.

## Detection

**Audit retention by data category (Secure by Design, Chapter 13):** Where audit records are needed after an instance or even the application is decommissioned, verify the authoritative audit store's retention independently from short-lived behavior/error logs. Check whether a shared logging pipeline accidentally inherits a shorter default retention or deletes the only compliant copy. The source favors separate streams, but a shared storage system with enforceable per-category retention and access policies can also meet the contract.
1. Identify events whose security, compliance or business contract needs a retained authoritative record.
2. Follow data from log calls and local files/stdout through sidecars, collectors, queues and persistent destinations. Verify access, retention and integrity properties.
3. Test controlled instance loss or rotation with synthetic events. Determine whether mandatory records survive and remain accessible for the specified period.
4. Check collection backpressure, delivery guarantees and whether the producer incorrectly assumes that local persistence means cross-instance durability.
5. Do not flag local files when a working shipper safely retains the relevant events. Distinguish SE-004 (sensitive log contents) and RI-OB-005 (an event was not emitted at all).

## Remediation
Provide a durable, access-controlled audit/log channel with a tested retention and delivery contract, such as reliable file forwarding, a managed collector, or a transactional audit store for high-assurance events. Use appropriate redaction and tamper resistance. Verify restart/loss behavior and do not require synchronous remote logging for every diagnostic message.

## Exceptions
Temporary debug logs without a durability promise are legitimate. Single-host persistent storage with validated backup/retention can suffice. A collector can preserve events even when an application writes to ephemeral local files; the particular logging product is not the issue.
