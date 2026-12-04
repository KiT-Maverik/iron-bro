import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'dependency-boundary-violations',
    name: 'Dependency Boundary Violations',
    summary: 'Modules import private internal files of other packages rather than approved public interfaces.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['repository', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Code in one independently owned package imports or instantiates implementation files marked private to another package, circumventing the package's supported entrypoint and compatibility contract. The dependency couples the consumer to internal layout or behavior not promised to remain stable.`,
    consequences: `Internal refactors can unexpectedly break external consumers, and tree-shaking, packaging and runtime resolution may differ from the published API. Tests based only on in-repo source imports can miss failures after actual package publication.`,
    detection: `Inspect import and require paths, tsconfig aliases, package.json exports, build entrypoints and published declarations. Confirm that an import crosses a genuine package or ownership boundary into a private source path and that a supported public API exists or is required. Rebuild consumers against the packaged artifact and test an internal implementation move. Exclude explicitly shared workspace source with one release lifecycle or sanctioned internal testing access.`,
    remediation: `Expose the needed operation through a narrow supported package export, migrate callers, and use lint/TS/project-reference or package-export checks to prevent new private imports. Test built packages and consumers; avoid broad wildcard exports or bypass aliases that simply hide the problem.`,
    exceptions: `Single-release monorepos may deliberately share implementation sources with a documented contract; in-package private imports are not automatically cross-package violations. If the provider lacks a suitable public API, coordinate a stable interface rather than forcing an incompatible workaround.`,
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
