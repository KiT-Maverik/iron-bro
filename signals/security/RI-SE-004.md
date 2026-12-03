---
id: RI-SE-004
name: 'Sensitive Process Memory Exposed Through Uncontrolled Crash Dumps'
summary: 'Production crash/core dumps can be generated, stored or exported with credentials and sensitive application state without appropriate restrictions.'
source: ai
basis: literature-derived
categories: ['security', 'backend', 'observability']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 12, §12.2 (Configured Passwords: memory dumps)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Sensitive Process Memory Exposed Through Uncontrolled Crash Dumps

## Problem

A production application holds credentials or confidential customer data in memory, while its crash/core dump mechanism writes that memory to a broadly readable path or includes it in unrestricted support uploads. A dump can outlive the process and bypass the application's normal data access controls.

## Consequences

- Credentials and personal or confidential data may become available to operators, support vendors or attackers with dump storage access.
- Incident artifacts can continue exposing secrets after application rollback or normal process termination.

## Detection

- Identify core dump settings, crash reporters, minidumps, systemd coredump policies, container dump volumes and support upload workflows; trace actual dump storage and access/retention policies.
- Determine whether sensitive values are present in retained memory and could be captured, and whether dumps are sanitized, encrypted or access-controlled. Do not infer exposure merely because diagnostic dumps can be enabled in a secure incident procedure.
- Contrast SE-004 (sensitive diagnostic log output), which covers logs/reports; this signal targets raw process memory snapshots that can include secrets even when logging is scrubbed.

## Remediation

- Restrict or disable nonessential production dumps; protect intentional debugging artifacts through encryption, short retention, audit and tightly scoped access; minimize secret residency where practical.
- Rotate credentials confirmed exposed through previously collected crash artifacts and review related backup/support distribution.

## Exceptions

- High-assurance incident response may require temporary secure memory dumps for severe failures; a blanket ban can damage diagnosis. Apply safeguards proportional to data sensitivity.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 12, §12.2 (Configured Passwords: memory dumps)](https://openlibrary.org/books/OL8592978M/Release_It%21)
