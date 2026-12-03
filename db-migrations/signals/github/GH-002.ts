import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/github/GH-002.md; original contribution kept in adjacent notes. */
const signal = {
    slug: 'github-insufficient-task-specification',
    name: 'Insufficient Task Specification',
    summary: 'Issue or pull request descriptions are too incomplete for a new agent to execute independently.',
    source: 'human',
    category: 'EFC',
    areas: ['repository', 'agent-workflows'],
    problem:
        'A nontrivial issue or pull-request task leaves essential success criteria, boundary conditions, affected components or user decisions only in a transient conversation. A new coding agent cannot determine the intended result or safely resume from the canonical issue/PR without guessing, despite the expectation that the work can continue across sessions.',
    consequences:
        '- A successor agent must reconstruct requirements from earlier conversation or code, ask unnecessary questions, or guess scope after a context reset.',
    detection:
        'Assess whether a fresh agent without the original chat can understand the objective, scope, constraints, expected deliverables, relevant references and acceptance criteria from the canonical task. Distinguish the initial task specification from execution progress (GH-003).',
    remediation:
        'Include sufficient objectives, bounds, relevant references, deliverables and acceptance conditions in the canonical issue or PR. Preserve essential user decisions and link to authoritative sources rather than duplicating entire documents or conversations.',
    exceptions:
        'A tightly scoped spelling correction or self-contained one-line fix can be adequately specified by a brief title and visible diff. Linked, maintained design documents and acceptance tests may already provide the missing detail, so duplication into the PR is unnecessary.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
