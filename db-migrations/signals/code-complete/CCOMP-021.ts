import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-021.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-side-effectful-arguments-depend-on-an-unspecified-evaluation-order",
    "name": "Side-Effectful Arguments Depend on an Unspecified Evaluation Order",
    "summary": "An expression reads and modifies related state across operands whose evaluation order is not guaranteed by the language, allowing different results or undefined behavior.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "cross-cutting"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "c",
        "cpp"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A function call or compound expression **both changes a value and uses that same or dependent state in another operand**, although the language does not guarantee the relative evaluation order those operations require. For example, with `n = 4`, C++ code such as `PrintMessage(++n, n + 2)` does not promise whether the second argument uses the original or incremented `n`. The permitted behavior, and in some language revisions the definedness of the expression, therefore depends on sequencing rules rather than the author's apparent left-to-right reading. In C, and in C++ before C++17, conflicting unsequenced accesses to the same scalar can make such a call undefined; since C++17, distinct function arguments are *indeterminately sequenced* relative to one another, so either order is possible but they do not interleave. The latter is an order-dependent result, not automatically undefined behavior.\n\nMcConnell uses this exact example in Chapter 31 §31.5 (pp. 759–760) to illustrate why a complex source line with side effects can conceal a correctness hazard. **The signal is not a prohibition against increment operators, multiple arguments, or any side effect.** It requires an actual shared-state dependency across unsequenced or unspecified-order evaluations.",
    "consequences": "- Calls can observe different argument values across supported compilers, language revisions or permitted evaluation orders.\n- In language revisions where conflicting accesses are unsequenced, the program may invoke undefined behavior rather than merely select an unpredictable order.\n- Code reviews and tests may accidentally assume left-to-right evaluation, producing portability defects when compilation settings change.\n- Refactoring a seemingly independent expression can silently change the effective ordering of mutations and reads.",
    "detection": "1. Locate expressions and function calls that both **write or mutate** state in one operand and **read or mutate** the same or aliased state in another operand or argument.\n2. Determine the exact source language, language-standard revision and overloaded-operator semantics. Distinguish unsequenced conflicting accesses in C and pre-C++17 from indeterminately sequenced ordinary function arguments in C++17 and later; the latter still have an unspecified relative order. These rules do not automatically apply to every operator or expression form.\n3. Trace all direct and indirect side effects, aliasing and permissible evaluation orders. Look for a reachable state where changing the legal evaluation order changes an output, error, or externally visible operation, or where the standard renders the expression undefined.\n4. Check whether explicit sequencing, a language-guaranteed short-circuit construct, an independently evaluated temporary or disjoint state already makes the expression safe. Relevant compiler diagnostics (for example Clang `-Wunsequenced` or GCC `-Wsequence-point`) are useful leads, not substitutes for checking the supported standard and actual data dependency.\n5. Distinguish from **CCOMP-001** (preprocessor macro argument *duplication*), **CCOMP-010** (a guard that *fails to suppress* eager evaluation), and **RG-RT-002** (opaque expression readability). Report only the relevant root cause when these mechanisms overlap.",
    "remediation": "Separate the mutation from dependent reads in explicit statements, or use constructs whose evaluation order is guaranteed by the exact language version and is clear to maintainers. For example, if both arguments should use the new value, increment `n` in one statement and then pass `n` and `n + 2`; if one should use the previous value, capture that value before incrementing. Preserve the intended ordering and error semantics and add a targeted regression test or compiler diagnostic where available.",
    "exceptions": "Expressions that operate only on disjoint state, read-only arguments, and computations under a documented guaranteed sequencing order are legitimate. Some APIs deliberately accept values precomputed at distinct call sites. Do not apply C/C++ sequencing assumptions to Java or JavaScript, which specify argument evaluation order differently, or treat all side-effectful expressions as automatically unsafe.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
