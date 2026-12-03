import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-012.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-duplicated-agent-responsibilities',
    name: 'Duplicated Agent Responsibilities',
    summary: 'Personas and skills repeat or conflict over the same duties rather than referencing canonical ownership.',
    source: 'human',
    category: SignalCategoryCode.ARC,
    areas: ['agent-personas', 'agent-skills'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Multiple skills or personas independently restate the same role, responsibilities or behavioral guidance rather than referencing a canonical definition.',
    consequences: '- Instructions drift and agents receive redundant or conflicting guidance.',
    detection:
        'Compare personas and skills for conflicting ownership of the same responsibility.\n\n**Confirmatory review:** Inspect reusable role definitions and task-specific agent instructions, looking for multiple independently maintained copies of the same responsibility. Compare actual wording and authority; demonstrate drift, conflicting review policy or repeated updates across files after a change. Distinguish repeated shared facts or intentionally independent expertise from duplicate ownership. Preserve independent reviewer separation even when refactoring shared guidance.',
    remediation:
        'Define reusable persona responsibilities once and compose them into applicable skills; retain distinct task-specific guidance and explicit ownership.\n\nGive each responsibility a canonical owner, share the relevant role definition and keep task-specific variations local. Review the actual load order and independence requirements before deduplicating review personas or approval stages.',
    exceptions:
        'Overlapping expertise is useful where separate roles provide independent perspectives. Different reviewers can independently assess the same concern with separate ownership of their verdicts; do not merge their roles merely to deduplicate prose.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
