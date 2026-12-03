import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-004.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-approximate-floating-point-results-compared-as-exact-values",
    "name": "Approximate Floating-Point Results Compared as Exact Values",
    "summary": "Numerical logic compares independently computed approximate floating-point quantities for exact equality despite an algorithm that can introduce representational or rounding differences.",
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
    "problem": "Code uses exact floating-point equality or inequality as a **semantic test for approximate numerical agreement**, although different supported computation paths can produce representationally different results for the same intended quantity. Binary floating-point fractions, accumulated rounding, cancellation and mixed magnitudes make exact equality unsuitable for that contract. This signal is not a general ban on `==` for floating-point values: it requires an approximate-equivalence requirement and a credible source of numerical error.",
    "consequences": "- Iterative calculations may never reach an expected equality condition or may take the wrong branch at a threshold.\n- Equivalent inputs calculated in different orders can produce different comparisons, breaking deduplication, convergence checks or test oracles.\n- Precision problems can be intermittent across supported runtimes, compiler settings and operation order.\n- Hard-coded absolute tolerances may introduce a second defect when values span very different scales.",
    "detection": "1. Locate floating-point `==`, `!=`, exact map/set-key matching, threshold tests, and test assertions in numerical computation paths.\n2. Establish whether the intended contract is **bitwise/exact identity**, exact representation of a known discrete value, or approximate quantitative equivalence. Do not infer the latter solely from the floating-point type.\n3. Trace how each operand was produced: literal representation, repeated additions, subtraction of close magnitudes, mixed magnitudes, transforms, serialization, and reductions. Where feasible, reproduce realistic values that should be considered equivalent but compare unequal.\n4. Review the domain's meaningful error budget, range, units, exceptional values (NaN/infinities) and termination rules. An epsilon appropriate for small values may be wrong near zero or for large values.\n5. Distinguish from **CC-015** when the primary issue is exact financial arithmetic rather than comparison of an otherwise appropriate approximate numeric domain.",
    "remediation": "For quantities intended to be approximate, define domain-appropriate comparison semantics and apply absolute and/or relative tolerances where justified, or use a numerically stable problem-specific criterion. Use exact integer, rational or decimal representations when the domain requires exact identity, such as money under an exact ledger contract. Select stable accumulation algorithms and verify numerical error against representative input scales. Test both near-equal and deliberately distinct values so a too-permissive tolerance cannot silently merge different outcomes.",
    "exceptions": "Exact comparisons can be intentional for sentinels, canonicalized values, exact powers-of-two, discrete representable states, identity of stored values, explicit API contracts or exact bit-pattern checks. A tolerance is not automatically correct for ordering, deterministic serialization or cryptographic verification. A single floating-point equality operator without a demonstrated approximate-equivalence contract is only a review lead.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
