import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/github/GH-003.md; original contribution kept in adjacent notes. */
const signal = {
    slug: 'github-missing-persistent-execution-state',
    name: 'Missing Persistent Execution State',
    summary: 'Multi-step work lacks durable checkpoints, progress, and remaining actions.',
    source: 'human',
    category: 'EFC',
    areas: ['repository', 'agent-workflows'],
    description:
        'For a complex multi-stage task, the canonical GitHub PR or issue should preserve the status of each stage, current blockers, completed decisions and the next actionable step. This is durable working state, not an independent handoff document or a transcript of every agent action.',
    problem:
        'A multi-stage task has no reliable progress checklist or equivalent persistent state in its canonical issue/PR, so a successor must reconstruct completed stages from chat history and scattered artifacts.',
    consequences: '- Interruptions lose completed decisions and cause duplicated work.',
    detection:
        "Inspect the canonical PR/issue for the stage checklist or equivalent: completed work, outstanding stages, blockers, next action and links to relevant evidence. Flag only when the task is complex enough to need durable progress and this state is missing or stale.\n\n**Review-handoff check (Software Engineering at Google, Chapter 19):** for a multi-reviewer change with outstanding review comments, required approvals or an author revision, follow the repository's actual PR state, review assignments and notifications. Verify that the next responsible party can determine whether they are blocked on another reviewer, an author response or a required check. A brief explicit handoff or maintained status may be sufficient; no custom attention-set implementation is necessary. Report a substantive _unrecoverable next-action gap_ that delays the shared task, not a PR without a particular label or dashboard.",
    remediation:
        'Maintain and update a concise stage checklist in the canonical issue/PR as work progresses. Link to essential decisions and verification evidence rather than copying whole logs or chat transcripts.',
    exceptions:
        'Short tasks or self-evident work need no formal checklist. An up-to-date PR/issue containing everything a successor needs is already an adequate continuation handoff; it does not require a separate summary.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
