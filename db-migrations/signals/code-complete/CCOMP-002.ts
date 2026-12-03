import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-002.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-required-behavior-executed-only-inside-a-debug-assertion",
    "name": "Required Behavior Executed Only Inside a Debug Assertion",
    "summary": "A required operation or side effect is embedded in an assertion expression that may be skipped in another supported build mode.",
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
    "problem": "A debugging assertion or development-only invariant check performs a **required action** as part of evaluating its condition: it mutates state, advances an iterator, acquires a resource, writes data, or invokes a necessary operation. In supported builds where the assertion is disabled or compiled away, the action may be skipped entirely, leaving debug/test behavior different from production. The mistake is **placing production-significant behavior inside conditional diagnostic evaluation**, not simply using assertions.\n\nMcConnell illustrates this with an action invoked inside a Visual Basic `Debug.Assert`; if that assertion is omitted, the action is omitted too (Ch. 8, §8.2). Other languages differ in when assertions are enabled, so investigate the actual runtime/build behavior instead of assuming every assertion is stripped.",
    "consequences": "- Production builds silently omit operations that appeared to execute in test or debug configurations.\n- Critical state transitions, initialization, cleanup, or integrity updates can be absent under a different compilation mode.\n- Unit tests can pass with assertions enabled while release builds behave differently or corrupt state.\n- An optimization or deployment setting can change business behavior without changing the visible call sites.",
    "detection": "1. Find debug-only assertions, condition checks, logging and contract macros/functions whose expressions may not execute in all supported build configurations.\n2. Inspect whether the asserted expression is pure observation or whether it performs a required operation, changes state, increments a value, or triggers I/O. Trace direct and indirect side effects through invoked helpers.\n3. Compare the actual compilation/runtime configuration for local, test, staging, and production. Confirm the expression is skipped or conditionally evaluated in a **supported** configuration and that the omitted work matters.\n4. Distinguish intentional debug-only verification from effects required by the ordinary program. An assertion that calls an expensive *pure* integrity check need not be problematic merely because it is disabled in production.\n5. Where feasible, compare a release build with assertions disabled against a debug build for the same relevant inputs; avoid treating a hypothetical build variant as a production defect without evidence.\n\nDo not conflate this with **CC-007**, where an existing safety check is unjustifiably disabled; this signal concerns the **hidden required side effect inside the assertion expression**. **RG-RT-015** covers internal invariants not checked at a suitable boundary, which is a separate diagnosis.",
    "remediation": "Execute the required operation as a normal statement, retain its result or outcome explicitly, and assert only on that observed result. Make business-critical checks and validation part of the supported production contract instead of relying on assertion activation. Test both relevant build modes when their assertion semantics differ.",
    "exceptions": "Assertions whose purpose is solely diagnostic and whose expression has no required externally observable effect are legitimate. Debug-only instrumentation, intentional fault injection, and development-only counters can be skipped in production by design when they cannot change required program behavior. Assertions that always evaluate in every supported mode do not exhibit this particular risk.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
