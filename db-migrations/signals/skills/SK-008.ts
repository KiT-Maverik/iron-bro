import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-008.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-missing-definition-of-done',
    name: 'Missing Definition of Done',
    summary: 'An agent task has no verifiable completion criteria.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Tasks or skills lack observable criteria establishing when work is complete.',
    consequences: '- Different agents can claim completion against incompatible standards.',
    detection:
        "Verify task descriptions include observable completion criteria and acceptance checks.\n\n**Confirmatory review:** Compare completion statements in the task or agent runbook to verifiable outputs: files, tests, publication state, review acceptance and documented blockers. Find an essential deliverable for which two reasonable reviewers could disagree on whether work is done because no observable gate exists. A checklist's mere absence is not a defect if a contract, test suite or accepted research deliverable already supplies adequate exit conditions.",
    remediation:
        'Define proportionate completion criteria and required evidence for relevant stages and the overall task; distinguish completion, blockers and optional follow-up.\n\nSpecify outcome-oriented acceptance checks, required verification commands where practical, artifacts to be handed over, allowed omissions and an explicit blocked status. Report which checks were actually executed; keep exploratory deliverables appropriately flexible.',
    exceptions:
        'Exploratory work may finish with a useful research result rather than a passing build. A discovery assignment may validly conclude with a justified recommendation and uncertainty rather than a production-ready patch.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
