import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/github/GH-001.md; original contribution kept in adjacent notes. */
const signal = {
    slug: 'github-ephemeral-artifact-accumulation',
    name: 'Ephemeral Artifact Accumulation',
    summary:
        'Temporary audit reports and migration notes clutter repository history instead of appropriate task records or artifacts.',
    source: 'human',
    category: 'EFC',
    areas: ['repository'],
    problem:
        'Agents commit transient reports, review notes, logs and task summaries alongside long-lived source without a durable repository-level need.',
    consequences: '- The repository becomes noisy and agents may mistake obsolete artifacts for current guidance.',
    detection:
        'Inspect newly committed report, log, audit-summary and migration-note paths in the repository tree and recent PRs. Identify their expected audience, update lifecycle and whether any build or review step treats them as an authoritative source. Trace references after the originating task closes: are they maintained, versioned, or now stale? Confirm repeated or misleading reliance on an ephemeral artifact before filing; do not infer a defect from a Markdown report alone.',
    remediation:
        'Move one-off task status and raw run output to linked PR/issue discussion or retained CI artifacts, with a concise durable summary when needed. Delete or archive obsolete duplicates only after confirming no consumers or compliance obligations. Preserve decision records, verified audit evidence and specifications in versioned source when the repository is their correct owner.',
    exceptions:
        'A versioned audit report, compliance finding, durable migration decision or documented experiment result may be an intentional repository artifact when maintainers rely on it and its lifecycle is clear. Do not delete historical decision evidence or reproducibility data merely to shorten the tree; the concern is stale temporary output that masquerades as current guidance.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
