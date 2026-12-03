import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/github/GH-005.md; original contribution kept in adjacent notes. */
const signal = {
    slug: 'github-missing-work-item-taxonomy',
    name: 'Missing Work Item Taxonomy',
    summary: 'Issues and pull requests lack a usable classification scheme for routing, filtering, and automation.',
    source: 'human',
    category: 'EFC',
    areas: ['repository'],
    problem:
        'GitHub issues and pull requests lack a coherent, consistently applied label taxonomy or equivalent classification for relevant work categories.',
    consequences: '- Different review and validation flows cannot reliably select their intended scope.',
    detection:
        'Review repository label definitions and representative current issues/PRs, including automation and contributor instructions. Identify a concrete work operation—triage, filtering, ownership routing, required check selection or reporting—that cannot reliably distinguish work classes because labels are missing or contradictory. Check whether milestones, projects, issue types or naming already provide equivalent classification. Do not treat label count or absence of category prefixes alone as a failure.',
    remediation:
        'Introduce the smallest usable classification scheme for actual triage and automation workflows, document who applies each label and whether labels are mutually exclusive, and update templates/automation and a representative batch of live work items. Avoid redundant labels or rebuilding classification already provided by another canonical GitHub feature.',
    exceptions:
        'A small repository with a few directly understood work items may have no genuine routing or classification burden. A maintained project board, GitHub issue types or another discoverable canonical workflow may already meet the classification requirement without introducing redundant labels.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
