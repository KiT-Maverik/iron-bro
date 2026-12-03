import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/ambiguous-error-sentinel-contracts.md; historical RG-RT-021 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-ambiguous-error-sentinel-contracts',
    name: 'Ambiguous Error Sentinel Contracts',
    summary: 'Failure is encoded as a magic return value that callers can mistake for legitimate successful data.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A method signals exceptional failure with a sentinel such as `-1`, `null` or a special string while otherwise returning ordinary data, without a distinct error contract. For example, an amount calculation returns `0` both for a valid zero amount and for a failed lookup. The concern is the possibility of silently treating failure as success, not a categorical ban on status codes or result types.',
    consequences:
        'Callers omit checks, conflate absence with failure or propagate fabricated successful values. Diagnostic context is lost, and errors may surface much later at a different layer.',
    detection:
        "Trace the return type, documented states and several consumers. Check whether the sentinel overlaps the valid domain, whether every caller handles it, and whether the error can be distinguished and logged. Demonstrate one ambiguous or ignored failure path before reporting. Structured status enums, typed `Result` values and protocol-defined error codes are not automatically defects.\n\n**In-domain sentinel misuse (Effective TypeScript, Item 36):** check whether a special value such as `-1`, `0` or `''` can be passed onward as if it were normal successful data. The source's index lookup example returns `-1` for absence, but `slice(-1)` is a legal operation with a surprising result, so an unchecked sentinel silently changes the algorithm. A `number | null` or tagged result can make missing values explicit, provided callers actually branch on that state. A documented `indexOf`-style return convention is not defective by itself.",
    remediation:
        'For *exceptional* failures in an exception-oriented API, **Replace Error Code with Exception** and handle the specific error at an appropriate boundary. For expected validation failures, use a discriminated result type, explicit error object or checked status. Migrate callers so no success path accepts the old sentinel; test normal values, each failure case and logging/telemetry. Preserve API compatibility where contractual.',
    exceptions:
        'Go-style explicit errors, systems/FFI status codes, streaming protocols and performance-sensitive interfaces may intentionally use return statuses. Exceptions are inappropriate for routine control flow and in environments without exception support.',
    supportingPublications: [
        'refactoring-guru-replace-error-code-with-exception',
        'github-danvk-effective-typescript-blob-main-samples-ch-design-in-domain-null-md',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
