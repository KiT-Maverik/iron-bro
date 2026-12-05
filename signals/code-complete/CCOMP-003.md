---
id: CCOMP-003
name: 'Intermediate Integer Arithmetic Exceeds Its Representation'
summary: 'A calculation can overflow or truncate at an intermediate operation even when the mathematically correct final result fits the destination type.'
source: ai
basis: literature-derived
categories: ['code-quality', 'reliability']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 12, §12.2, pp. 293–295 — integer division and intermediate overflow'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Intermediate Integer Arithmetic Exceeds Its Representation

## Problem

An arithmetic expression is designed from the final mathematical value, but its **individual intermediate operations** use integer representations that cannot hold the necessary magnitude or precision. For example, multiplying two bounded integers before dividing by a scale factor may overflow during multiplication even though the mathematically correct quotient is in range. Integer division performed before multiplication can instead discard a needed fractional part. The implementation assumes algebraic equivalence without accounting for the language's evaluation order and numeric semantics.

The signal concerns an inspectable mismatch between the expression's supported input domain and its intermediate representation—not the presence of integer arithmetic alone.

## Consequences

- Overflow may wrap, trap, throw, produce undefined behavior, or trigger a security-sensitive size error, depending on the language and checked arithmetic settings.
- Premature integer division loses information and can silently change counts, ratios, quotas, dimensions, or resource allocations.
- Small test values can pass while realistic upper-bound values fail.
- Changing the output variable to a wider type may not help if overflow already occurred before assignment.

## Detection

1. Identify integer computations for sizes, offsets, time, money in minor units, counts, ratios and other consequential quantities. Recover the supported input ranges and integer types, including signedness and checked/unchecked mode.
2. Evaluate **every subexpression at the type and order actually used**, especially products before divisions, casts after arithmetic, mixed signed/unsigned expressions, and boundary values. Do not check only the final result's range.
3. Confirm the expected result against exact or arbitrary-precision arithmetic or a reference calculation. Find a reachable range where an intermediate wraps, traps, becomes undefined, or truncates unexpectedly.
4. Inspect whether the language or library already supplies checked operations, a sufficiently wide intermediate, an exact integer/big-integer representation, or range validation. A fixed, statically proven small range is an exception.
5. Distinguish this from **CC-015** (domain-specific monetary rounding) and **CC-006** (general boundary behavior). Report one primary cause when an overflow happens to manifest at a boundary.

## Remediation

Promote operands **before** overflowing operations, use appropriately wide or arbitrary-precision integer arithmetic, checked math and explicit overflow handling, or carefully reorder operations when equivalence is provable. For ratios, represent the intended rational/rounding semantics rather than relying on accidental integer truncation. Verify realistic extrema, negative values, intermediate magnitudes, and overflow behavior with targeted tests. Do not automatically replace an exact integer with floating point: that can introduce a different loss of precision.

## Exceptions

Intentional modular arithmetic, hashes, bit masks, bounded counters and well-specified overflow behavior can be correct when the wraparound semantics are explicit and guaranteed by the language. Integer division is appropriate for intentionally truncated quotients. A potential large value outside all supported input bounds is not an established finding.
