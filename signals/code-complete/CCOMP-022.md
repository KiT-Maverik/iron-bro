---
id: CCOMP-022
name: "Maintained Comment Contradicts the Executable Contract"
summary: "An active code comment asserts behavior, constraints or invariants that no longer match the implementation and can misdirect changes or callers."
source: ai
basis: literature-derived
categories: ["documentation", "code-quality", "reliability"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 32, §§32.4–32.5, pp. 788, 795–797 — misleading and stale comments"
    link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Maintained Comment Contradicts the Executable Contract

## Problem

An active source comment, function header or nearby explanation states a **current behavior, bound, side effect, ownership rule or other usage contract** that conflicts with what the code actually implements. The executable behavior or its contract changed without the corresponding comment, or prose still describes obsolete implementation steps. Readers may rely on the misleading description when maintaining the implementation or calling the API.

McConnell notes in Chapter 32 §32.4 that comments which are difficult to update tend to become inaccurate and misleading, and in §32.5 advises explaining *why* instead of narrating brittle implementation details. **The specific defect requires a demonstrable, material contradiction**, not a low documentation count or a preference for a particular comment style.

## Consequences

- Consumers, maintainers and AI review agents can act on incorrect preconditions or outdated guarantees.
- Tests and adjacent documentation may perpetuate an obsolete assumption rather than verify the current contract.
- A real correctness regression can be hidden when reviewers accept the comment's false explanation.
- Obsolete workaround instructions can preserve unnecessary complexity or remove necessary safeguards.

## Detection

1. Locate active comments that assert concrete current behavior, units, bounds, supported inputs, error handling, side effects, mutation, or ownership. Prioritize comments near changes to the corresponding operations.
2. Trace the current executable path, applicable interface contract, and representative callers/tests. Compare the comment's **specific factual assertion** against real behavior; avoid inferring contradiction from a mere difference in wording.
3. Establish at least one supported scenario in which the code and the claim disagree, and explain why that discrepancy could affect a meaningful engineering decision.
4. Check which source is intended to be authoritative: sometimes the code is wrong and the comment correctly records a promised external contract. Do **not** automatically rewrite or delete the comment to match erroneous code.
5. Distinguish from **DO-001** (repetitive low-information prose), **RG-CS-013** (comments compensating for opaque code), **DO-002** (essential knowledge too remote from its use), and **CC-005** (unfulfilled public API expectations). Report one primary issue if the comment discrepancy only reveals that the API itself violates its documented external contract.

## Remediation

Reconcile the intended domain/interface contract with the executable behavior, then correct the implementation, the comment, or both as appropriate. Prefer durable rationale, constraints and surprising effects over fragile step-by-step narration. Keep consequential assumptions near the code they qualify and add regression tests where the mismatch masks a concrete behavioral defect.

## Exceptions

Clearly labeled historical examples, TODOs for future changes, comments quoting an external specification, or deliberately hypothetical notes need not describe current behavior. A trivial wording mismatch without a meaningful semantic difference is not a qualifying finding. Transitional compatibility code can legitimately differ from an earlier specification when the divergence is explicitly documented.
