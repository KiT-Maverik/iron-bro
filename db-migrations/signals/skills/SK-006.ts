import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-006.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-ambiguous-review-remediation-policy',
    name: 'Ambiguous Review Remediation Policy',
    summary: 'Reviewers are not told whether to report, fix, or independently verify issues.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Review instructions omit whether the agent should report, fix, verify or escalate findings, even when the intended workflow requires remediation.',
    consequences: '- Concurrent changes or unresolved findings result from ambiguous remediation ownership.',
    detection:
        'Check reviewer instructions for whether to report, fix or escalate findings.\n\n**Confirmatory review:** Read the reviewer prompt, PR permissions, stage definitions and acceptance checklist. For a concrete finding, identify whether the reviewer is permitted to change the code, required to report only, obliged to retest or should escalate. Trace how that ambiguity changes the outcome: unowned findings, duplicated fixes, premature approval or bypassed independent acceptance. A reviewer explicitly restricted to comments is not failing by declining to implement.',
    remediation:
        'Explicitly distinguish review-only from review-and-fix assignments. For the latter authorize in-scope fixes, verification and a final report of resolved and remaining findings; preserve independent review when required.\n\nState explicitly for each reviewer stage whether it only reports, may make scoped changes, must independently verify fixes or must escalate outside scope. Preserve a separate review pass when required and report which findings were fixed, verified and still unresolved.',
    exceptions:
        'A reviewer may also implement fixes when its assigned role and workflow explicitly permit it; independent review is not required for every small change. In a formal approval workflow, reviewer comments may be the only authorized output. Require implementation only if expressly delegated.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
