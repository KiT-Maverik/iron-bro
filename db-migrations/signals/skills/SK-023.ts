import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-023.md; no author-set database ID. */
const signal = {
    slug: 'skills-repeated-full-scope-analysis',
    name: 'Repeated Full-Scope Analysis',
    summary: 'Agents repeatedly scan the entire repository rather than reusing valid scoped findings.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Agents reanalyze the entire repository for each small continuation without reusing still-valid scoped findings.',
    consequences: '- Repeated searches consume time and context while delaying decisions.',
    detection:
        'Compare subsequent agent sessions for unnecessary repeated full repository analysis.\n\n**Review procedure:** Inspect successive task handoffs, repository-analysis instructions and evidence cache boundaries. Identify a repeated entire-codebase search even though the relevant files, commit SHA, prior confirmed findings and unchanged dependencies remain available. Compare what changed and whether scoped revalidation would have provided equivalent confidence; record actual cost such as repeated processing, expensive tool calls or delayed completion. Do not reuse outdated findings across material refactors or trust-boundary changes without rechecking.',
    remediation:
        'Reuse fresh scoped findings and inspect only changed or implicated code on continuation.\n\nPersist canonical scoped findings with file paths, revision and uncertainty, then inspect changed and dependency-impacted areas on continuation. Revalidate assumptions at the current commit; expand the search only when changes, unresolved ambiguities or a new full-audit objective warrant it.',
    exceptions:
        'A fresh full audit is warranted after major changes or when earlier findings are stale.\n\nA security audit, major architecture change or untrusted/stale handoff may require an independent full assessment. A cheap targeted scan can be simpler than maintaining elaborate cache state.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
