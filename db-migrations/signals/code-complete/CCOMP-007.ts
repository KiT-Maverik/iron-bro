import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-007.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-unmarked-switch-fallthrough-creates-hidden-cross-case-execution",
    "name": "Unmarked Switch Fallthrough Creates Hidden Cross-Case Execution",
    "summary": "A switch branch flows into the next case in a fallthrough-capable language without a clear, intentional and verified combined-case contract.",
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
        "cpp",
        "java"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "In a language or switch syntax where finishing one case does **not** automatically exit dispatch, a branch can continue into the next case and execute its behavior. The code omits an exit or an unmistakable declaration of intentional fallthrough, or nests constructs so that the actual cross-case control path is difficult to see. The defect is **unintended or operationally ambiguous shared execution across variants**, not use of `switch` itself.",
    "consequences": "- One selected variant can trigger unrelated actions belonging to another variant.\n- A modification to an adjacent branch silently changes behavior for earlier branches.\n- Interleaved loops, conditionals and case labels obscure the reachable path and complicate review.\n- Tests focused on a single branch may miss additional downstream side effects.",
    "detection": "1. Identify switch-like constructs **with fallthrough semantics** in the actual language and syntax variant. For example, Java's traditional colon-labeled switch statement groups can fall through, while arrow-labeled switch rules do not fall through to the next label. Do not apply this signal to non-fallthrough pattern matching or exhaustive expressions merely because they use `switch` syntax.\n2. Trace each case from label to termination, including nested `if`, loops, `break`, `return`, `throw`, `continue`, `goto` and explicit fallthrough constructs. Check whether a `break` exits the intended switch or only an inner construct.\n3. For cases flowing into subsequent labels, inspect the domain contract and evidence of intent: explicit `[[fallthrough]]`, recognized annotation/comment, shared empty labels, or an intentional cumulative operation. A comment is not a substitute for correctness.\n4. Confirm unintended effects, confusing/fragile flow or unverified shared semantics on a supported branch; where feasible execute tests selecting both the first and subsequent cases. A missing keyword by itself is not always a finding.\n5. Distinguish from **RG-CS-008**, which diagnoses dispersed variant-specific dispatch policy, and **CC-006**, which diagnoses broader boundary behavior. Choose the narrowest causal report when the same branch is defective.",
    "remediation": "End each independent branch using the appropriate language control statement or return; extract a shared operation when several variants legitimately share behavior. Where fallthrough is intentional and idiomatic, express it through language-native annotations or a clear project-recognized convention and add tests of cumulative effects. Untangle overlapping case labels and nested control structures rather than relying on indentation to imply execution boundaries.",
    "exceptions": "Consecutive empty labels, explicitly annotated shared behavior, intentional cumulative configuration and some parser/state-machine implementations can require fallthrough. Modern switch expressions or pattern matching without implicit fallthrough are outside scope. A compiler/linter-enforced intentional fallthrough contract may already prevent the problem.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
