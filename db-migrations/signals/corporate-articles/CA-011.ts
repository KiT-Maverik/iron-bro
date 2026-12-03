import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-011.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-misleading-architectural-abstractions',
    name: 'Misleading Architectural Abstractions',
    summary:
        'Names and documentation promise independent agent capabilities although the implemented execution path provides only a simpler, incompatible mechanism.',
    source: 'ai',
    category: 'ARC',
    areas: ['documentation'],
    problem:
        "An implementation labels components 'agents', 'skills', or 'actions', but they share indistinguishable behavior, lack the independently promised orchestration/traces, or do not meet their documented interfaces. This is a mismatch between declared design and real behavior, not a claim that deterministic workflows are inherently bad.",
    consequences:
        '- Maintainers and reviewers make incorrect assumptions about observability, extensibility and operational behavior.\n- Required runtime capabilities appear implemented in architecture diagrams but are absent in practice.',
    detection:
        '- Trace each advertised role from public docs/API to implementation and exercised runtime behavior.\n- Compare each advertised capability against an observable contract: distinct inputs, outputs, state transitions, tool permissions, lifecycle hooks or traces **when those were actually promised**. Mere shared implementation or repeated terminology is insufficient.\n- Locate a concrete caller, configuration or operational workflow that relies on the advertised distinction, and show the mismatched runtime behavior before reporting a finding.\n- Verify any promised agent state, lifecycle, tool orchestration or traceability using representative tests.',
    remediation:
        '- Rename components honestly if a deterministic workflow meets requirements, or implement the genuinely required capabilities.\n- Align documentation, interface tests and actual runtime behavior.',
    exceptions:
        '- Simple deterministic workflows are often preferable; flag only a demonstrated discrepancy with real, required behavior or documentation.',
    supportingPublications: [
        'article-youtube-watch-6tjfjhpjvh0',
        'article-aietalks-talks-i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
