---
id: SQLA-026
name: 'Unrestricted Persistence CRUD Bypasses Domain Operations'
summary: 'A persistence-oriented interface permits callers to mutate domain state without invoking required business operations or invariants.'
source: ai
basis: literature-derived
categories: ['database', 'architecture', 'reliability']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 25 — Magic Beans, pp. 278–292'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Unrestricted Persistence CRUD Bypasses Domain Operations

## Problem

A domain model exposes unrestricted row-level CRUD methods inherited from an Active Record or comparable persistence abstraction. Callers can update state directly instead of invoking the domain operation that coordinates validation, side effects and transitions.

## Consequences

Mandatory notifications, authorization checks or state-transition rules may be skipped; policy is repeated across controllers or entry points; persistence changes can leak into the business interface.

## Detection

Trace all mutation paths for an entity with a documented nontrivial invariant. Compare direct save/update/delete calls with intended domain operations and demonstrate a reachable bypass of required behavior. Check database constraints, hooks and service-level restrictions before concluding enforcement is missing. Active Record inheritance alone is insufficient.

## Remediation

Expose behavior-oriented operations that enforce the invariant and coordinate persistence via a restricted adapter or composition where useful. Make unsupported direct mutations inaccessible or enforce the invariant at a shared boundary. Test every permitted entry point; retain database-level constraints where appropriate.

## Exceptions

Simple CRUD screens, prototypes and data-centric services with no additional business rule may safely use Active Record. If the only concern is testability or persistence coupling, use TE-006 or the appropriate existing architecture signal instead. CC-036 and CC-054 cover broader cross-entry policy and layer dependency problems.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 25 — Magic Beans, pp. 278–292](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
