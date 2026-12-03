import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-003.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'secret-knowledge',
    name: 'Secret Knowledge',
    summary:
        'Material architecture or usage constraints exist only in human memory or past conversations, rather than discoverable durable contracts.',
    source: 'human',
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
        'Material constraints, non-obvious usage semantics or architectural decisions needed for correct work are known to a person or recorded only in transient conversations, with no discoverable durable representation available to subsequent agents.',
    consequences:
        '- New agents may repeat mistakes, misuse otherwise valid interfaces or unknowingly violate requirements.\n- Users must repeatedly supply the same context, and repository-only reviews may miss requirements that are not observable from the code.',
    detection:
        'Compare explicit user corrections, conversation history, reported incidents and relevant decisions with discoverable contracts, tests and repository guidance. Investigate recurring misunderstandings where evidence exists. Ask targeted questions when an ambiguity is material and cannot be resolved from available sources. A repository-only audit cannot establish the existence or completeness of undisclosed human knowledge; do not infer a missing rule merely from the absence of documentation.\n\nDistinction: DO-002 concerns knowledge that is already documented but poorly discoverable at its point of use; this pattern concerns material knowledge that has no suitable durable representation.\n\n**Repository-visible evidence gate:** Start from an accessible decision, issue, review correction, test expectation or interface contract that explicitly establishes a material requirement. Point to the absent durable contract and its intended consumer. A repository-only agent cannot prove what a person privately remembers; when the underlying decision is unavailable, mark the signal **not assessable / insufficient evidence**, not a confirmed finding. Do not infer an undocumented requirement merely from an absent comment. DO-002 instead addresses contracts that already exist but are hard to discover.\n\n**Example:** An accessible design decision establishes that an external identifier must stay stable, yet the code and available contracts have no enforceable or discoverable representation of that requirement. Without that recorded decision, its supposed existence is not established.',
    remediation:
        'Capture confirmed durable constraints in appropriate contracts, types, tests, concise usage documentation or canonical instructions where subsequent consumers can discover them. Prefer enforceable contracts when practical; avoid recording unconfirmed assumptions or transient preferences as permanent policy.',
    exceptions:
        'Incidental conversational preferences, self-evident behavior and genuinely temporary decisions need not become permanent repository guidance. Confidential knowledge may require a suitable access-controlled durable source rather than public documentation.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
