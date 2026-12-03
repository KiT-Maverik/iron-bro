import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-011.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-historical-negative-instructions',
    name: 'Historical Negative Instructions',
    summary: 'Instructions accumulate obsolete prohibitions that no longer protect active invariants.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-skills', 'documentation'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Active instructions describe or prohibit obsolete or nonexistent functionality without protecting a relevant, technically possible invariant.',
    consequences: '- Current rules are buried under historical exceptions.',
    detection:
        'Identify legacy prohibitions whose protected functionality no longer exists.\n\n**Confirmatory review:** Locate an active negative rule and recover the feature, code path or threat model it originally prohibited. Check the current repository for whether that action remains technically possible and risky; examine tests or access boundaries that already enforce the invariant. Flag an instruction only when its rule has become factually obsolete and burdens current interpretation. Keep explicit prohibitions for realistic safety or data-loss risks even if they originated from an old incident.',
    remediation:
        'Remove historical prohibitions that no longer protect active constraints; describe the current positive contract where useful. Retain prohibitions protecting realistic risks.\n\nDelete instructions whose prohibited behavior is no longer reachable or meaningful, retaining present-tense constraints and security controls. If a historical failure must be preserved, move it to an archive or rationale section rather than treating it as an active step.',
    exceptions:
        'An explicit prohibition remains useful when the risk is still technically possible. A preventative prohibition may be essential even if the dangerous path is rarely used, as long as it remains possible.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
