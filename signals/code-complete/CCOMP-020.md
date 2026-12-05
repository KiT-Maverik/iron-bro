---
id: CCOMP-020
name: 'Visual Indentation Contradicts the Executed Control-Flow Scope'
summary: "Indentation visually groups statements under a conditional or loop even though the language's syntax executes some of those statements outside that control construct."
source: ai
basis: literature-derived
categories: ['code-quality', 'reliability']
architectureStyles: ['agnostic']
languages: ['c', 'cpp', 'java', 'javascript', 'typescript', 'csharp']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 31, §§31.1,31.4, pp. 732–733, 748–749 — indentation versus actual statement scope'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Visual Indentation Contradicts the Executed Control-Flow Scope

## Problem

In a brace-optional or single-statement control construct, indentation and vertical grouping make multiple operations **appear controlled by the same `if`, `for`, `while` or similar clause**, but the actual grammar controls fewer statements. For example, a Java loop without braces executes only the immediately following assignment per iteration; two additional identically indented assignments execute after the loop. The code's visible organization communicates a different behavior from the program the compiler runs.

McConnell demonstrates precisely this contrast using a three-assignment element-swapping loop in Chapter 31 §31.1 (pp. 732–733). The failure is **a misleading mapping between presentation and syntactic scope with consequential behavior**, not stylistic disagreement about brace placement or indentation width.

## Consequences

- A later operation may execute unconditionally or only once even though maintainers think it is guarded or repeated.
- Iteration indexes or temporary state may be used after the intended loop, potentially producing stale values or out-of-range access.
- A reviewer or agent may incorrectly reason about control flow, miss an existing defect, or extend an unbraced block without realizing the added statement is outside the guard.
- Small formatting-only edits may conceal or expose the problem while preserving the actual defective execution semantics.

## Detection

1. Inspect control statements whose body is a single statement without explicit delimiters, especially where several subsequent statements share deeper indentation or a comment that treats them as one block.
2. Use the actual parser/compiler grammar or AST to determine which statements belong to the control construct. Do not treat whitespace indentation as a reliable scope delimiter in brace-based languages.
3. Compare this real grouping to nearby intended behavior, comments, data flow, callers and tests. Trace representative inputs that differentiate guarded/repeated execution from unconditional or post-loop execution.
4. Confirm a material mismatch or a concrete modification hazard in an important path. **Do not report** an intentionally unbraced single statement whose visual grouping correctly communicates the behavior; a project-wide braces convention alone is not sufficient evidence.
5. Distinguish from **CC-047** (an unintended empty body, such as `while(condition);`), **CC-006** (general boundary behavior) and **AR-006** (unjustified architecture-wide convention drift). This signal concerns a **nonempty but falsely grouped syntactic scope**; avoid issuing duplicate findings for one defect.

## Remediation

Add explicit braces or the language's equivalent block delimiters around the operations that truly belong together, and align the visible layout with their actual control-flow ownership. When only the first statement is intended to be controlled, reformat the remaining statements to expose that intent unambiguously. Apply the project's formatter and static checks, and verify semantics with regression cases for both the controlled and uncontrolled paths.

## Exceptions

Compact, clear single-statement guards and intentionally unbraced loops can be readable when their exact scope is obvious. Languages such as Python use indentation as syntax, so a whitespace-scoping analysis must follow that grammar instead. A formatting difference that does not conceal behavior or imply an incorrect operation is not this signal.
