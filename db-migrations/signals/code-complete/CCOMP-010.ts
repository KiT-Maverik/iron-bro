import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-010.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-guard-condition-uses-eager-evaluation-instead-of-required-short-circuiting",
    "name": "Guard Condition Uses Eager Evaluation Instead of Required Short-Circuiting",
    "summary": "A predicate relies on one condition preventing an unsafe later evaluation, but the chosen operator or expression form still evaluates that later operand.",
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
    "problem": "A boolean expression is intended to **guard an operation**—for example, check `denominator != 0` before division, verify a reference is non-null before dereferencing, or test a collection's bounds before indexing. However, an eager logical/bitwise operator, custom overloaded operator, evaluation order or precomputed operand evaluates the supposedly guarded operation even when the guard fails. The syntax may look like a safe conjunction while the **actual language and operator semantics** do not guarantee that the second operand is skipped.\n\nMcConnell's Chapter 19, §19.1 specifically contrasts safe short-circuit conjunction with a Java-style non-short-circuit boolean operation that still divides by zero when the guard is false.",
    "consequences": "- A rejected input can still trigger division by zero, null dereference, invalid access or other runtime failure before the guard takes effect.\n- Side effects may execute despite a false precondition, causing unintended writes, logging, resource use or external calls.\n- Tests for normal inputs pass while a boundary or invalid-input case fails unexpectedly.\n- Developers can accidentally alter the safety contract by changing an operator or extracting a guarded expression into an eagerly evaluated temporary variable.",
    "detection": "1. Identify boolean conditions that contain a **precondition followed by an operation that requires it**, such as nullable accesses, divisions, bounds checks, lazy initialization, permission-sensitive side effects or state-dependent calls.\n2. Determine the precise language, operator overloads and evaluation semantics. In Java/C# boolean expressions, `&` and `&&` can have different eager/short-circuit behavior; in JavaScript, `&` performs bitwise coercion rather than boolean short-circuiting. Do not infer semantics from the operator's English name.\n3. Trace evaluation order, including arguments and temporaries computed **before** the final predicate, and reproduce an input that makes the first condition false. Confirm whether the unsafe operand still runs.\n4. Assess whether the second operand is actually unsafe to evaluate under the guard-false state. Pure, safe and intentionally eager evaluation is not this signal.\n5. Distinguish from **CC-006** (broader boundary behavior) and **RG-RT-002** (opaque expressions). This signal specifically concerns the mismatch between protective intent and evaluation semantics.",
    "remediation": "Use the language's appropriate short-circuit operator or explicit staged `if` checks so that the guarded expression cannot run before its precondition holds. If evaluation order is unclear or overloaded, separate the condition into documented steps and test a guard-false case that would fail if the unsafe operand ran. Keep side-effectful operations out of boolean expressions unless order and conditional execution are part of a clear contract.",
    "exceptions": "An eager operator can be legitimate for safe, intentionally evaluated operands, including operations where both sides must run. Some languages and expression forms guarantee laziness differently from C/Java/JavaScript; evaluate the actual semantics before reporting. The presence of `&` or `|` alone is not evidence of a defect when those operators are used intentionally for bitwise operations or validated eager boolean logic.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
