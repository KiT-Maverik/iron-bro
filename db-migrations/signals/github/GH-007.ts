import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/github/GH-007.md; original contribution kept in adjacent notes. */
const signal = {
    slug: 'github-excessive-execution-narration',
    name: 'Excessive Execution Narration',
    summary: 'PR comments and task logs are flooded with redundant activity updates instead of decisions and evidence.',
    source: 'human',
    category: 'EFC',
    areas: ['repository', 'agent-workflows'],
    problem:
        'Agent-operated PRs accumulate repeated comments listing routine tool calls, minor edits and running-status changes, while consequential decisions, actionable findings and verified outcomes become difficult to locate. The defect is lost signal in the durable task record, not the existence of progress updates or necessary forensic logs.',
    consequences: '- Important unresolved findings get buried in activity noise.',
    detection:
        'Read a representative long-running PR discussion in chronological order. Categorize comments into durable decisions, changed acceptance criteria, unresolved blockers, verification evidence and routine operation narration. Check whether repeated "started/running/done" comments obscure a required next action or cause the reviewer to miss a material change; compare the same information against check summaries and linked logs. Only flag concrete discoverability or review costs, not merely a large comment count.',
    remediation:
        'Collapse mechanical progress into an updated checklist or one concise status comment, while preserving material decisions, failures, current blockers and exact verification references. Link immutable CI logs and commits rather than copying them. Keep required audit histories available in the governed audit system; do not erase evidence to optimize brevity.',
    exceptions:
        'Detailed audit trails are justified for regulatory, forensic or debugging needs; the anti-pattern is repetitive narration that obscures decisions and verification.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
