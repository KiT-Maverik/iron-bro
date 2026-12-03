import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/antipatterns-1998/APB-005.md; source document remains immutable. */
const signal = {
    slug: 'point-to-point-integration-contracts-proliferate-without-shared-semantics',
    name: 'Point-to-Point Integration Contracts Proliferate Without Shared Semantics',
    summary:
        'Multiple components or systems independently maintain pair-specific adapters and formats for the same integration capability, causing widespread change coupling.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A family of subsystems that share a meaningful interaction model connects through independently authored, pair-specific interfaces, translation rules, credentials/configuration and protocols. Adding or replacing a member requires changing many unrelated consumers or building another custom edge. The problem is ungoverned **contract/semantic fragmentation**, not merely the existence of multiple services or integrations.',
    consequences:
        '- Business or schema changes require coordinated modifications to numerous adapters and clients.\n- Equivalent interactions drift in validation, errors, security and interpretation; cross-system interoperability becomes brittle.\n- Each new participant increases integration and regression scope instead of reusing an adequate contract.',
    detection:
        '1. Map actual producers, consumers, API/event/ETL contracts and integration adapters for a concrete repeated capability. Use repository configuration, schema mappings, client code and deployment routes; diagrams alone are insufficient.\n2. Identify multiple pairwise transformations or client-side assumptions solving materially the **same contract**. Verify change amplification (which files/systems must be modified when one participant is added or replaced) or actual semantics drift.\n3. Check whether domain differences, trust boundaries, performance, data residency or separate ownership legitimately require distinct integrations. A shared transport or a single API gateway alone does not guarantee common semantics.\n4. Distinguish from AR-006 (general implementation inconsistency), AR-008 (duplicate implementations of one behavior) and APB-004 (fine-grained locality leakage). Report one mechanism, not three labels for the same coupling.',
    remediation:
        'Extract a stable shared interchange contract or capability-level abstraction only where multiple real participants have compatible semantics. Use versioned schemas, adapters at incompatible boundaries, contract tests and explicit error/security policies; migrate an edge at a time and verify old/new consumers. Do not impose one universal data model or an expensive enterprise service bus where distinct bounded contexts should remain independent.',
    exceptions:
        'Legitimate one-off integrations, independently evolving bounded contexts, safety/security isolation and source-specific adapters may be simpler and safer than a global common interface. A limited number of well-governed point-to-point edges is not itself an antipattern.',
    supportingPublications: ['antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
