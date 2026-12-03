---
id: SBD-SE-005
name: 'Untrusted Input Can Forge or Corrupt Operational Log Records'
summary: 'Untrusted values enter an operational logging format without effective structural encoding or limits, letting input alter record meaning or downstream log processing.'
source: ai
basis: literature-derived
categories: ['security', 'observability', 'backend']
supportingPublications:
    - title: 'Dan Bergh Johnsson, Daniel Deogun, Daniel Sawano, Secure by Design (2019), Ch. 12 §12.3.1, pp. 303–304; Ch. 13 §13.4.1, pp. 333–334'
      link: 'https://www.manning.com/books/secure-by-design'
reporter: null
---

# Untrusted Input Can Forge or Corrupt Operational Log Records

## Problem

A handler writes caller-controlled identifiers, headers, payload fragments, or other unchecked text into logs that downstream consumers treat as structured or trusted records. Delimiters, newline/control characters, escape sequences, huge values, or payloads with embedded synthetic timestamps/severity/JSON members may change how a collector, alert, dashboard, or forensic tool interprets the event. A later normalization or parsing step can turn this into a **second-order log injection or integrity** issue.

The concern is not simply logging a string: structured logging with proper escaping, length limits, restricted field interpretation and safe downstream parsing can accept untrusted values correctly.

## Consequences

- Attackers may forge apparent operator/audit entries, hide an event in noisy or malformed output, or misattribute a request.
- A parser, collector, or dashboard consuming injected log content may behave incorrectly or interpret attacker text as a new record.
- Large injected values can overwhelm log processing, storage or alerting when there are no effective limits.

## Detection

1. Identify log calls handling externally supplied data, such as a URL, reservation ID, username, user-agent or downstream response. Follow the data to its _effective_ serialized format, collector and any parsing/indexing or alerting logic.
2. Inspect how field values are escaped, encoded, bounded and classified. In plain-text logs, test line breaks, control characters and message prefixes; in JSON/structured logs, verify the serializer preserves data as one field rather than raw concatenated structure.
3. With safe synthetic payloads in an isolated environment, verify whether untrusted text can create another apparent event, change severity/identity/category, break a structured parser or trigger an unauthorized log-consumer behavior.
4. Confirm a consequential interpretation or resource-budget failure and the absence of equivalent safeguards in SDKs, collectors or sinks. The mere existence of `logger.info(userInput)` is insufficient evidence of a vulnerability.

## Remediation

Use structured log APIs with context-appropriate escaping and normalization, bounded field sizes, stable event identifiers, and safe parsing at downstream consumers. Distinguish trusted metadata from untrusted user fields; restrict or sanitize control characters where the log transport requires it. Keep required provenance and correlation fields outside user-controlled payloads. Apply log ingestion quotas if an attacker can generate disproportionate load.

## Exceptions

An appropriately encoded log field, read as data by a bounded and trusted collector, may safely contain arbitrary user text. Investigative debugging may intentionally store supplied payloads in restricted environments with suitable quotas and redaction.

## Catalog overlap

SE-004 addresses **sensitive information appearing in diagnostics**; this signal instead requires log-record or downstream-consumer integrity failure. SE-002 is the general input-validation boundary; use the specific log-sink signal only when a log-specific mechanism is independently demonstrable. Do not emit both for the same unchecked value without distinct defects.
