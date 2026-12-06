---
id: CCOMP-001
name: 'Function-Like Macro Changes Argument Evaluation Semantics'
summary: 'A textual macro presented as a callable expression can change operator grouping, execute an argument more than once, or expand into an unintended control-flow scope.'
source: ai
basis: literature-derived
categories: ['code-quality', 'reliability']
architectureStyles: ['agnostic']
languages: ['c', 'cpp']
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 7, §7.7, pp. 182–184 — macro expansion and call-site hazards'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Function-Like Macro Changes Argument Evaluation Semantics

## Problem

A preprocessor macro is used as if it were an ordinary function, expression, or single statement, but textual substitution does **not** preserve the call semantics its callers assume. The expanded source may have incorrect operator precedence, evaluate a supplied expression multiple times, or execute only part of a multi-statement macro under an unbraced conditional or loop. A common risky shape is a function-like macro that substitutes an argument into several expression positions even though callers can pass an increment, function call, or other side-effectful expression. **The recurring problem is a mismatch between the apparent call contract and the preprocessor's actual expansion**, not the mere use of a macro.

## Consequences

- Correct-looking call sites calculate a different result because the macro body or substituted argument is not safely grouped.
- A call with side effects can perform writes, increments, allocation, or I/O more than once.
- A macro that expands to multiple statements can unexpectedly change loop/conditional scope, control flow, or variable state.
- Debugging and static analysis are harder when the effective operations are invisible without preprocessing.

## Detection

1. Identify function-like or multi-statement preprocessor macros in code paths that matter. Inspect **their definitions and real call sites**, not only the macro name.
2. Examine the preprocessed expansion or reconstruct it for representative compound arguments, especially expressions with side effects, casts, ternaries, arithmetic, or nested calls. Check correct grouping of the entire replacement expression and of each argument use.
3. Count how often each macro argument expression is evaluated. A function call or increment may be evaluated multiple times when the macro text contains several copies of an argument. Parentheses alone **do not** solve multiple evaluation.
4. Check whether multi-statement replacement text behaves as one syntactic statement in supported `if`/`else`, loop, and block contexts, and whether it is intentionally safe in those contexts.
5. Confirm a reachable behavioral mismatch, a realistically unsafe supported call site, or a documented macro API that does not constrain unsafe argument forms. **Do not report** a carefully scoped single-evaluation macro solely because it is implemented with `#define`.

Distinguish from **RG-RT-002** (opaque expression complexity) and **RG-RT-010** (unexplained domain literal): these can coexist but neither captures preprocessor expansion changing the number and scope of evaluations.

## Remediation

Prefer an ordinary function, `inline` function, template, `constexpr`/named constant, or language-native typed construct when it provides the required semantics. If a macro is necessary, group the full expression and each substituted argument appropriately and avoid evaluating a side-effectful argument more than once. For a multi-statement C/C++ macro used as a statement, a `do { ... } while (0)` wrapper usually preserves single-statement behavior at `if`/`else` call sites, including when the caller adds a trailing semicolon; bare `{ ... }` does not reliably provide that property. Verify that the wrapper does not change an intentional `break` or `continue` contract, and account for any language-specific macro extension. Some goals require a different API or a language/compiler-specific mechanism to bind an argument exactly once. Verify behavior by inspecting the expansion and testing realistic call sites.

## Exceptions

Include guards, conditional compilation, token pasting, code-generation macros, compile-time feature selection, and other intentional preprocessor metaprogramming may be legitimate. An expansion that is restricted to constant or side-effect-free arguments by an enforced contract may be safe. Do not demand function-call semantics from macros deliberately documented as syntactic forms.
