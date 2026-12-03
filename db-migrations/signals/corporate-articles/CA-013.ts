import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-013.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-imports-of-nonexistent-package-exports',
    name: 'Imports of Nonexistent Package Exports',
    summary:
        'Source imports symbols that are absent from the installed version of a dependency or from its documented public exports.',
    source: 'ai',
    category: 'CRS',
    areas: ['dependencies', 'tooling'],
    problem:
        'Generated code guesses exports from memory, conflates package versions or invents named exports (e.g., an icon not present in the installed lucide-react version). The import fails in a clean build or runtime, or resolves only through an unintended private path.',
    consequences:
        '- Compilation or application startup breaks; generated previews may be blank.\n- Proposed workarounds can introduce accidental private API dependencies or change intended behavior.',
    detection:
        '- Resolve the exact dependency version from the lockfile and package manager workspace, including its public export map, conditional module entrypoints and type declarations.\n- Check the imported name against that installed artifact, then reproduce module resolution in the applicable build and runtime target. A current upstream documentation page may describe a different package version.\n- Differentiate a genuinely absent public export from a supported subpath, type-only import, workspace alias or intentional private-internal package usage. Report only a failing or unsupported import under the declared contract.',
    remediation:
        '- Use a real supported export while preserving the required semantics; replace mistaken icons/components with verified alternatives when appropriate.\n- Align dependency versions and usage together and run the relevant build/type checks.',
    exceptions:
        '- Conditional platform exports can be correct when resolved in the intended environment.\n- Explicitly private internal imports may be valid within a package if its boundary contract permits them.',
    supportingPublications: ['article-vercel-blog-how-we-made-v0-an-effective-coding-agent'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-vercel'] as const satisfies readonly SignalSetSlug[];
export default signal;
