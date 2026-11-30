# Stage 5 — Remediation and Exceptions

All 177 anti-pattern candidates now contain both full sections.

- Added missing Remediation sections: 120; preserved existing ones: 57.
- Added missing Exceptions sections: 120; preserved existing ones: 57.
- Each entry now contains six authoring sections: Description, Problem, Consequences, Detection, Remediation, and Exceptions, in order.
- The content is a careful editorial articulation of the previously discussed candidate failure modes. It has not been independently validated against production systems.
- Exceptions are important: observations like wildcard exports, extra package entrypoints, one-use variables, test mocking, cache disabling, and compatibility code are NOT inherently defects.
- No API, validator, generator or product infrastructure has been created.
- Remaining tasks: provenance/evidence only where verifiable; editorial review and semantic deduplication.
