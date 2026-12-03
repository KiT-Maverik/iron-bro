import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-004.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-reinventing-standard-tooling',
    name: 'Reinventing Standard Tooling',
    summary: 'Custom scripts duplicate established formatter, test runner, build, or orchestration capabilities.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling'],
    problem: 'Custom implementation replicates established test-runner, formatter, or build-system functions.',
    consequences: '- The project inherits maintenance and compatibility obligations already handled by standard tools.',
    detection: 'Identify a bespoke formatting, file-discovery, test-runner or build helper and write down the functionality it promises. Compare exact output/edge-case requirements with repository-installed standard tools (formatter, linter, runner, compiler, orchestrator), including supported plugins, configuration and portability. Confirm redundant maintenance, output drift or errors; do not label a specialized tool wasteful solely because it is custom.',
    remediation: 'Configure and invoke existing maintained tooling when it covers the contract. Remove redundant custom transformations incrementally, compare before/after behavior on representative fixtures and retain clear extension points for unsupported project-specific work. Document legitimate deviations rather than building another formatter or parser.',
    exceptions: 'Custom tools are justified by proven requirements that standard tools cannot satisfy.',
    supportingPublications: ['code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
