# ub-mode source extraction

Source: Robert C. Martin (Uncle Bob), [`ub-mode` agent instructions](https://github.com/unclebob/ub-mode/blob/3da62bf3fcfd2034de41f30d920d2739e566171f/SKILL.md), pinned to commit `3da62bf3fcfd2034de41f30d920d2739e566171f`. [Repository](https://github.com/unclebob/ub-mode) and [author announcement, 25 October 2026](https://x.com/unclebobmartin/status/2114388856976069095).

This directory records **independently authored, evidence-based engineering review signals** derived from `ub-mode`. It does not install, redistribute, or execute the source skill, or turn every agent instruction into a defect. Follow the [knowledge contract](../KNOWLEDGE-CONTRACT.md): confirm a concrete potentially harmful mechanism, contextual exceptions, and a defensible remediation. Source guidance is an input for investigation, **not** a universal rule.

## Extraction decisions (initial full pass)

| Source instruction | Catalog disposition | Rationale |
| --- | --- | --- |
| Make Operations Idempotent | **New UB-001** | Repeat-after-success or crash-before-ack duplicate effect; distinct from CC-029's partially failed operation |
| Test Behavior, Not Implementation | **Enrich TE-011** | Already detects tests coupled to internal calls rather than observable contracts |
| Mutator: kill survivors, cover uncovered | **Existing CC-056 in sibling PR #39** | The *Clean Code, 2nd edition* extraction already defines a precise mutation-survivor signal; do not duplicate or backport its record. CC-023 and TE-015 remain broader related coverage |
| Laziness Protocol: one decision in one place | Existing AR-015, AR-013 | Independently maintained facts or redundant fallbacks; no new duplicate |
| TDD: expected failing test and minimal passing change | Existing CC-023, TE-008, CC-037 | Evaluate actual missing regression protection and unverified changes, not mandatory test-first chronology |
| Redesign From First Principles; Subtract Before You Add | Existing AR-009, AR-013, AR-016 | Premature adapters/defensive overengineering/redundant transforms |
| Model Domain; make illegal states impossible; do not silence compiler | Existing CC-017, TY-001, TY-004, AR-013 | Type and invariant failures need specific evidence |
| Boundary Discipline; pure business logic | Existing AR-005, AR-015 and appropriate boundary signals | Do not flag legitimate validation at multiple trust boundaries or impose purity in all architectures |
| Fix Root Causes; Attack the Premise | Existing AR-014, TE-019, AR-013 | Process advice alone is not a reliable code finding; report the proven masking mechanism |
| Separate Before Serializing Shared State | Existing CC-016, CC-038–CC-044 | Races, deadlocks, contention, scheduling and unbounded work already have distinct diagnostics |
| Crapper complexity/coverage gate | Existing CC-023, TE-007 and complexity signals | A CRAP score can guide investigation, but an unconditional `< 10` threshold would generate unjustified findings |
| Dryer structural duplication gate | Existing AR-015; RG-CS-014 in PR #30 | Similarity `>= 0.8` is only a tool heuristic; equivalent structure need not mean a shared semantic decision |
| Refactoring: pin behavior, change structure, verify | Existing CC-037 | Significant behavior-preserving changes need appropriate verification |
| Keep logs, context lean, stage work, cleanup, commit | Existing GH/SK/CX signals where applicable | Mostly agent process instructions; no standalone code defect just for not following a ritual |

**Deduplication:** One underlying defect should yield one primary finding. Where source guidance overlaps existing entries, add the source as supporting evidence without changing IDs. For example, an under-asserted test is not simultaneously a mutation-testing finding, CC-023, TE-011, and TE-015 unless there are genuinely independent problems.

**Cross-PR note:** This child PR is based directly on [Clean Code PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31). Some Refactoring.Guru signals live in [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30), so do not transplant those files merely to add attribution. Sibling [PR #39](https://github.com/KiT-Maverik/iron-bro/pull/39) already contains **CC-056** (meaningful mutations surviving tests), and [PR #37](https://github.com/KiT-Maverik/iron-bro/pull/37) enriches CC-023 and TE-015. Therefore this PR deliberately **does not** edit those two documents. After PR #39 lands, add an `ub-mode` supporting-publication entry to CC-056 if source attribution is still useful. Coordinate normal stacked-PR integration with [PR #38](https://github.com/KiT-Maverik/iron-bro/pull/38) as well.
