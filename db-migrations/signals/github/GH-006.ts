import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/github/GH-006.md; original contribution kept in adjacent notes. */
const signal = {
    slug: 'github-inconsistent-version-control-naming',
    name: 'Inconsistent Version Control Naming',
    summary:
        'Pull request titles, commit messages and branch names lack consistent conventions needed for predictable navigation or automation.',
    source: 'human',
    category: 'EFC',
    areas: ['repository'],
    problem:
        'Pull request titles, commit messages and branch names lack defined or consistently applied conventions where predictable naming would support navigation, task identification or automation.',
    consequences: '- Discovery and automated routing require fragile ad hoc heuristics.',
    detection:
        'Inspect contributing guidance, automated branch/commit/PR parsers and a representative sample of recent changes. Check which systems require a particular format (changelog/release automation, issue linkage, review filtering) and whether inconsistent names demonstrably cause rejection, ambiguity or manual correction. Confirm the problem with a real parsing/routing example; a mix of readable names without a dependency is not evidence.',
    remediation:
        'Document a minimal predictable naming convention at the point of use and align PR templates, release scripts and bot checks to it. Apply automated enforcement only where formatting is a machine contract, and verify representative branch, commit and PR names pass without obscuring meaningful change descriptions.',
    exceptions:
        'Human-readable naming differences are harmless when branch/commit/PR titles remain unambiguous and no release, reporting or automation system relies on their exact shape. Avoid imposing arbitrary casing and prefixes merely for cosmetic uniformity.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
