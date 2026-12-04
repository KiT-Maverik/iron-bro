import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-007.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-duplicated-tooling-policies',
    name: 'Duplicated Tooling Policies',
    summary:
        'Equivalent compiler, lint, format, or workflow rules are independently maintained across packages or configurations.',
    source: 'human',
    category: 'MNT',
    areas: ['tooling', 'dependencies'],
    problem:
        'Multiple packages or tooling configurations independently maintain equivalent rules intended to implement the same policy.',
    consequences:
        '- Independent copies increase maintenance work and can drift, producing inconsistent checks and feedback across workspaces.',
    detection:
        'Compare effective lint/compiler/formatter configurations—not just raw config text—across related packages, and identify rules meant to express the same policy. Look for independently copied options that have silently drifted or require synchronized edits for every policy change. Verify intentional environment overrides, language-version differences and tooling compatibility before treating shared-looking rules as one contract.',
    remediation:
        'Extract only common policy into a supported shareable configuration/module; compose package-specific overrides explicitly and test that effective rules match the intended behavior. Define ownership and a regression check for required shared invariants rather than duplicating policy text or centralizing unrelated exceptions.',
    exceptions:
        'Different environments, languages or build targets may require distinct policies. Do not centralize superficially similar rules that have independent reasons to evolve.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
