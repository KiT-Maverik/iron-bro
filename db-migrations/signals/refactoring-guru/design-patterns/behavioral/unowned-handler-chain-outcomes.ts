import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/behavioral/unowned-handler-chain-outcomes.md; historical RG-DP-007 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-unowned-handler-chain-outcomes',
    name: 'Unowned Handler-Chain Outcomes',
    summary:
        'A request can be silently dropped, handled multiple times or skip mandatory checks because chain completion and forwarding rules are unclear.',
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
        "A configurable handler chain neither clearly defines whether processing is 'first handler wins' or 'all handlers run' nor guarantees what happens if no handler accepts a request. One handler may return without forwarding despite being unable to process, or multiple handlers may produce side effects when exactly one should. This is a specific routing contract defect, not an objection to middleware or handler chains.",
    consequences:
        'Requests disappear without error, privileged steps are bypassed, duplicate effects occur, and behavior depends on registration order or plugin availability. Monitoring may report a successful dispatch even when no handler performed the requested work.',
    detection:
        'Document whether each handler may accept, reject, stop, transform or forward a request, and how the chain ends. Trace representative success, no-match, failure and cancellation cases, including short-circuit behavior and permutations of handler order that the API permits. Check whether the chain uses exclusive dispatch or cumulative middleware and whether an early handler may legally terminate the sequence. Check whether validation/authentication steps are mandatory regardless of which handler claims the request. Demonstrate a request that violates the declared dispatch contract before reporting; a chain that intentionally ignores unhandled events may be correct. Distinguish `AR-014` (generic suppression of errors) and avoid filing both for the same silently dropped request.',
    remediation:
        'Define an explicit completion result (handled/unhandled/error) and forwarding semantics; ensure terminal behavior is deliberate. Validate registration order and mandatory preconditions at an appropriate trusted boundary rather than relying on an optional plugin to run. For security-sensitive steps, enforce authorization independent of user-configurable ordering or optional handler registration. Add tests for no-match, exactly-once handling or full-pipeline execution as the contract requires. If the chain is static and short, a direct dispatcher may be simpler.',
    exceptions:
        'GUI event bubbling and best-effort notification pipelines may intentionally stop at the first handler or drop unhandled events. A middleware pipeline that deliberately runs all steps is not wrong; the critical requirement is a coherent, testable contract.',
    supportingPublications: ['refactoring-guru-design-patterns-chain-of-responsibility'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
