import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-003.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-intermediate-integer-arithmetic-exceeds-its-representation",
    "name": "Intermediate Integer Arithmetic Exceeds Its Representation",
    "summary": "A calculation can overflow or truncate at an intermediate operation even when the mathematically correct final result fits the destination type.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "cross-cutting"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An arithmetic expression is designed from the final mathematical value, but its **individual intermediate operations** use integer representations that cannot hold the necessary magnitude or precision. For example, multiplying two bounded integers before dividing by a scale factor may overflow during multiplication even though the mathematically correct quotient is in range. Integer division performed before multiplication can instead discard a needed fractional part. The implementation assumes algebraic equivalence without accounting for the language's evaluation order and numeric semantics.\n\nThe signal concerns an inspectable mismatch between the expression's supported input domain and its intermediate representation—not the presence of integer arithmetic alone.",
    "consequences": "- Overflow may wrap, trap, throw, produce undefined behavior, or trigger a security-sensitive size error, depending on the language and checked arithmetic settings.\n- Premature integer division loses information and can silently change counts, ratios, quotas, dimensions, or resource allocations.\n- Small test values can pass while realistic upper-bound values fail.\n- Changing the output variable to a wider type may not help if overflow already occurred before assignment.",
    "detection": "1. Identify integer computations for sizes, offsets, time, money in minor units, counts, ratios and other consequential quantities. Recover the supported input ranges and integer types, including signedness and checked/unchecked mode.\n2. Evaluate **every subexpression at the type and order actually used**, especially products before divisions, casts after arithmetic, mixed signed/unsigned expressions, and boundary values. Do not check only the final result's range.\n3. Confirm the expected result against exact or arbitrary-precision arithmetic or a reference calculation. Find a reachable range where an intermediate wraps, traps, becomes undefined, or truncates unexpectedly.\n4. Inspect whether the language or library already supplies checked operations, a sufficiently wide intermediate, an exact integer/big-integer representation, or range validation. A fixed, statically proven small range is an exception.\n5. Distinguish this from **CC-015** (domain-specific monetary rounding) and **CC-006** (general boundary behavior). Report one primary cause when an overflow happens to manifest at a boundary.",
    "remediation": "Promote operands **before** overflowing operations, use appropriately wide or arbitrary-precision integer arithmetic, checked math and explicit overflow handling, or carefully reorder operations when equivalence is provable. For ratios, represent the intended rational/rounding semantics rather than relying on accidental integer truncation. Verify realistic extrema, negative values, intermediate magnitudes, and overflow behavior with targeted tests. Do not automatically replace an exact integer with floating point: that can introduce a different loss of precision.",
    "exceptions": "Intentional modular arithmetic, hashes, bit masks, bounded counters and well-specified overflow behavior can be correct when the wraparound semantics are explicit and guaranteed by the language. Integer division is appropriate for intentionally truncated quotients. A potential large value outside all supported input bounds is not an established finding.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
