import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-030.md; database identity is allocated on import. */
const signal = {
    slug: 'error-taxonomy-misaligned-with-caller-recovery',
    name: 'Error Taxonomy Misaligned with Caller Recovery',
    summary:
        'Low-level exception varieties leak into consumers that need the same recovery action, or distinct actionable failures are collapsed into one indistinguishable outcome.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A component passes through a vendor- or implementation-specific collection of failure types that forces its callers to branch repeatedly even though those failures all require the same action, such as retry, report unavailable, or abort. The reverse is also a defect: errors requiring different recovery decisions are flattened into one generic class with no recoverable classification. The issue is **misalignment between the error contract and what callers can meaningfully do**, not the sheer number of exception classes.',
    consequences:
        '- Consumers duplicate error-handling branches, import vendor-specific classes and change when low-level exception details evolve.\n- A caller may fail to distinguish retryable timeouts, invalid credentials, permanent validation failures or caller faults.\n- Unnecessary wrapping can lose provenance or conceal the original cause, delaying diagnosis.',
    detection:
        "Choose an actual call boundary, enumerate relevant errors and inspect representative callers' reactions. Group outcomes by recovery decision, such as retry, compensate, reject input, alert or propagate. Check whether callers handle multiple failure classes identically or must inspect string messages to distinguish recoverable cases. Verify whether an existing typed `Result`, status enum, exception hierarchy or documented error code already provides appropriate distinctions. **Confirm** measurable branching, coupling or misbehavior; do not infer a defect merely because an API has many error variants. Distinguish from **TL-008** (missing diagnostic context), **RG-RT-021** (ambiguous error sentinels), and **AR-014** (silent suppression).",
    remediation:
        "Translate implementation-specific failures at a stable boundary into caller-relevant categories and retain the underlying cause and safe diagnostic metadata. Expose a typed result or exception hierarchy consistent with the application's error idioms, and keep truly different recovery decisions distinguishable. Add tests for each recovery category, including unknown failures. Avoid duplicating wrappers over every call merely to standardize a familiar vendor class when the added indirection has no benefit.",
    exceptions:
        'Public libraries, observability tools and administrative diagnostics sometimes need detailed original error types. Protocol-specified error codes, Go error wrapping, Rust `Result` variants and Java checked errors can all be appropriate; no universal rule requires unchecked exceptions. Preserve vendor-specific data when consumers genuinely need it to recover.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e', 'a-philosophy-of-software-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'clean-code-1e',
    'a-philosophy-of-software-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
