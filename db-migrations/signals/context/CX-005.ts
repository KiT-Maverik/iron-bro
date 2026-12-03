import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-005.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'ambiguous-source-of-truth',
    name: 'Ambiguous Source of Truth',
    summary: 'Conflicting references exist without an authority hierarchy.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-context', 'documentation'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Two or more instructions, specifications, documents or implementation references claim authority over the same decision without clear priority, version or ownership. An agent may unknowingly obey an obsolete or inappropriate source even if each reference is plausible in isolation.',
    consequences:
        '- Review and generated code may follow a stale or inapplicable contract, producing incompatible behavior or inconsistent updates.\n- Disagreement can remain invisible if the agent does not surface which source it trusted or why.',
    detection:
        '- Identify materially conflicting instructions or definitions for the same requirement, including repository files, published docs, schemas, product policy and agent prompts.\n- Compare authorship/ownership, version, scope, approval state, lifecycle and where each source is consumed. Determine whether a documented precedence rule or generated canonical artifact already resolves the conflict.\n- Show an actionable ambiguity that could change the implementation decision; similarly worded but context-specific rules are not automatically inconsistent. Surface unresolved authority disputes rather than choosing a source by recency alone.',
    remediation:
        '- Document the canonical owner and a precedence rule for the relevant scope; mark superseded guidance and link derived artifacts to the authoritative contract.\n- Where possible, generate copies from one source or add drift checks. Preserve independently authoritative external requirements and document how conflicts are resolved.\n- Test representative agent tasks or consumer paths to ensure the correct source is selected and uncertainty is escalated.',
    exceptions:
        '- Different policies may legitimately apply by product, region, version or audience; distinguish contexts rather than imposing global uniformity.\n- Multiple references are acceptable when each has a clear role and precedence, even if their wording differs.',
    supportingPublications: [
        'patrick-kelly-how-context-drift-impacts-ai-agents',
        'cloudflare-engineering-standards-enforcement',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-cloudflare'] as const satisfies readonly SignalSetSlug[];
export default signal;
