import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-029.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-threat-model-mitigation-not-reflected-in-code',
    name: 'Threat Model Mitigation Not Reflected in Code',
    summary:
        'A security requirement explicitly approved in the relevant threat model is missing or contradicted by the implementation.',
    source: 'ai',
    category: 'SEC',
    areas: ['documentation'],
    problem:
        'Design review records a required authorization, validation, logging, rate limit or isolation control, but the relevant code change fails to implement that control, or weakens it without a new approved decision. The fact that a PR does not link a threat model is only a discovery risk—not proof that the mitigation is absent.',
    consequences:
        '- Previously agreed security controls can be lost between design and code review.\n- Static security scans may miss domain-specific threats and reviewers can overestimate security completion.',
    detection:
        '- Find the approved and currently applicable threat model, its trust-boundary diagrams, scope and explicitly mandatory mitigations for the affected component.\n- Trace each required control to the actual code entrypoints, shared middleware, authorization checks and verification tests. Test the trust boundary with both allowed and disallowed representative cases where feasible.\n- Distinguish missing implementation from missing document backlinks: a PR lacking a threat-model link is a traceability concern, not proof of a missing mitigation. Report a security gap only when an applicable mitigation is absent, bypassed or contradicts approved risk acceptance.',
    remediation:
        '- Implement the missing mitigation or obtain documented, authorized revision of the threat model; link evidence to code and tests.\n- Expose relevant security-review artifacts to the code-review workflow without copying stale requirements.',
    exceptions:
        '- Controls implemented elsewhere in a trusted layer may fully satisfy the model when verified.\n- Approved risk acceptance or superseding threat reviews can legitimately change requirements.',
    supportingPublications: ['dropbox-design-to-code-security-gap'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-dropbox'] as const satisfies readonly SignalSetSlug[];
export default signal;
