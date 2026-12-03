---
id: RI-AR-001
name: "Cross-System Integration Coupled to Another Service's Mutable Database"
summary: "A system directly reads or changes another service's owned schema, creating release coupling or bypassing domain invariants."
source: ai
basis: literature-derived
categories: ['architecture', 'database', 'reliability']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 18, §18.3 (Adaptable Enterprise Architecture: Dependencies Between Systems—Databases)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Cross-System Integration Coupled to Another Service's Mutable Database

## Problem

One independent application or bounded context bypasses the owning system's supported integration contract by treating its private tables as a shared interface. Direct reads couple consumers to undocumented schema and meaning; direct writes can bypass business validation, caches or invariants enforced by the owner.

## Consequences

- A routine schema/semantic change can break several independently released systems and make the owning database hard to evolve.
- Unauthorized writes or races can create states the owning application never expects, with difficult debugging and rollback.

## Detection

- Trace database connection strings, SQL/ORM table references and database privileges across independently owned services. Identify ownership, published read models/replicas, migration coordination and required cross-team release cadence.
- Verify concrete coupling: consumers read private schema assumptions, writes bypass owner invariants, or a schema migration must update multiple services simultaneously. Distinguish intended shared-database monoliths, stable governed data products and explicit ETL/export contracts.
- Do not flag a query solely because it targets a database outside its own package; classify architecture boundaries and actual contract ownership first.

## Remediation

- Use a stable owner-provided API, events, governed data export/read model or bounded ETL for cross-system integration; define versioning and freshness needs explicitly.
- Migrate direct writes to owner-controlled operations and decouple reporting with appropriate read replicas, permissions and data contracts. Consider performance and consistency trade-offs rather than prescribing synchronous REST everywhere.

## Exceptions

- An explicitly governed shared database, reporting replica or analytics platform can be an intentional integration contract with maintained schema stability and appropriate read/write ownership.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 18, §18.3 (Adaptable Enterprise Architecture: Dependencies Between Systems—Databases)](https://openlibrary.org/books/OL8592978M/Release_It%21)
