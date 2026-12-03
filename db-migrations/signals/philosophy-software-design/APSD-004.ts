import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-004.md; editorial slug and original chapter references are distinct from DB identity. */
const signal = {
    "slug": "philosophy-software-design-internally-knowable-decisions-delegated-to-api-callers",
    "name": "Internally Knowable Decisions Delegated to API Callers",
    "summary": "A commonly used operation forces consumers to repeat configuration or supply values that the responsible module can determine safely itself.",
    "source": "ai",
    "category": "ARC",
    "areas": [
        "api"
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
    "problem": "An API makes callers provide mechanical details that are already available to the callee or have one valid common-case choice. Repeating that choice across callers leaks lower-level rules into unrelated code. For example, a response builder requires each caller to copy a protocol version from the original request even though the response component already has the request.",
    "consequences": "- Multiple consumers independently duplicate the same mechanics and can provide inconsistent values.\n- Common operations become harder to use correctly and require more knowledge than their purpose warrants.\n- Future changes to an internal default or derivation rule spread across callers instead of remaining local.",
    "detection": "1. Identify a parameter, setup call or configuration option repeated by most consumers. Determine whether the responsible component already possesses the data needed to derive it or can apply a well-defined safe common-case default.\n2. Trace actual call sites and show how an omitted, stale or inconsistent value can change behavior or force coordinated maintenance.\n3. Check whether consumers legitimately need different choices, a contextual policy, observable configuration or security-sensitive explicit consent. A common-looking value is not necessarily callee-owned.\n4. Confirm that centralizing the rule measurably reduces caller work or a real correctness risk. Do not report optional parameters, explicit critical policy controls or mere configurability as defects.\n\n**Configuration handoff check (Ousterhout, Chapter 8):** inspect retry intervals, buffer sizing, cache capacity and other knobs exposed to consumers. Determine whether users have information to choose better values or whether the module can compute safe, adaptive defaults from real measurements. Demonstrate needless caller burden or drift; configuration and overrides are legitimate where workloads, objectives, operational priorities or security policy genuinely differ.",
    "remediation": "Compute reliably derivable fields within the owning component and provide documented defaults for routine behavior. Keep narrowly scoped overrides for true exceptions; validate them against invariants. Preserve auditability where an explicit choice matters. Add tests for the normal behavior and for supported overrides.",
    "exceptions": "Security boundaries, payment semantics, authorization scopes, performance tuning or workload-dependent policies can require explicit caller intent. Defaults that hide important policy choices or silently change outcomes are worse than an explicit parameter.",
    "supportingPublications": [
        "a-philosophy-of-software-design"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design"];
export default signal;
