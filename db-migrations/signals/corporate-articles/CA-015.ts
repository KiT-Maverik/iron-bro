import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-015.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-undeclared-runtime-dependencies',
    name: 'Undeclared Runtime Dependencies',
    summary:
        "Code imports an external runtime package that is not declared in the owning package's applicable dependency manifest.",
    source: 'ai',
    category: 'RLB',
    areas: ['dependencies', 'ci-cd', 'tooling'],
    problem:
        'Generated source starts importing a new runtime package but its owning package.json or equivalent manifest omits the direct dependency. The code may appear to work in a development monorepo through hoisted or transitive packages but fails in isolated builds or deployment.',
    consequences:
        '- Fresh clones, production installs and published consumers may fail to resolve modules.\n- Accidental transitive dependency reliance makes upgrades fragile and nonreproducible.',
    detection:
        '- Map every relevant runtime import to its owning workspace/package manifest, distinguishing direct imports from builtins, type-only imports, workspace packages and aliased local modules.\n- Resolve the dependency according to the package manager, including declared peer/optional dependencies and host-provided contracts. A top-level installation can hide a missing direct declaration in a nested package.\n- Reproduce an isolated package installation, publish simulation or deployment build. Report a missing declaration only when the importing package is responsible for providing that dependency under its supported consumption model.',
    remediation:
        '- Add missing direct runtime dependencies in the correct workspace/package manifest and update the lockfile with the package manager.\n- Remove unused imports; verify the package builds without ambient hoisted dependencies.',
    exceptions:
        '- Built-in modules and project-internal imports do not require external dependencies.\n- Peer or optional dependencies can be correct when documented and intentionally supplied by the consumer.',
    supportingPublications: ['article-vercel-blog-how-we-made-v0-an-effective-coding-agent'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-vercel'] as const satisfies readonly SignalSetSlug[];
export default signal;
