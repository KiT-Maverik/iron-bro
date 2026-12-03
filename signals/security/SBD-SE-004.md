---
id: SBD-SE-004
name: 'Privileged Maintenance Operations Bypass Versioned Domain Controls'
summary: 'Ad hoc privileged scripts and direct data edits are not maintained with the domain rules and deployment contracts they can bypass.'
source: ai
basis: literature-derived
categories: ['security', 'backend', 'tooling']
supportingPublications:
    - title: 'Dan Bergh Johnsson, Daniel Deogun, Daniel Sawano, Secure by Design (2019), Ch. 10 §10.5, pp. 266–269'
      link: 'https://www.manning.com/books/secure-by-design'
reporter: null
---

# Privileged Maintenance Operations Bypass Versioned Domain Controls

## Problem

Recurring administrative operations such as bulk imports, cleanup, replays or account repairs are executed through hand-maintained SQL/shell fragments or unrestricted database/host access outside the versioned application lifecycle. The scripts can lag behind database migrations, skip domain validation, or perform broader writes than the task warrants. The problem is an **uncontrolled consequential maintenance path**, not simply SSH, a SQL console or a separately deployed admin tool.

## Consequences

- Old maintenance commands corrupt data when schema and business invariants evolve.
- Overprivileged credentials can change unrelated records or bypass authorization.
- A repair may have no reproducible version, safety checks, audit trail, rollback path or tested effect.

## Detection

1. Find repository-visible operational runbooks, SQL/shell scripts, CI admin jobs, maintenance endpoints and privileged deployment roles used for recurring state-changing tasks.
2. Trace the scripts' effective writes and side effects through current domain invariants, schema migrations, transaction rules, permissions and version history.
3. Identify who can invoke them, whether privileges are task-scoped, whether changes are reviewed/tested, and whether successful/failed executions leave sufficient audit records.
4. Demonstrate a credible high-impact bypass, stale schema assumption or untracked privileged command. Generalized access alone is a lead, not proof of an exploitable defect.

## Remediation

Version and test recurring admin operations alongside the system they modify. Prefer narrow, authenticated and audited administrative commands or carefully scoped scripts that enforce domain invariants, validate inputs and support safe retry/rollback. Keep documented break-glass mechanisms separately permissioned and monitored. Consider capacity isolation for admin operations that must function during front-end overload, but do not mandate separate processes in every system.

## Exceptions

Approved database migrations, one-time emergency repairs and restricted maintenance consoles may legitimately use direct elevated access with approvals, backups, review and rollback. A small deployment can retain well-reviewed scripts without adding a new administrative service.

## Catalog overlap

SE-019 concerns unauthorized command invocation; AR-015 concerns multiple owners of a fact. Use this signal only for the independently problematic _uncontrolled operational write path_ and avoid reporting the same underlying defect twice.
