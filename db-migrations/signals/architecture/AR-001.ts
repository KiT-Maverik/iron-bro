import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'unnecessary-relative-import-complexity',
    name: 'Unnecessary Relative Import Complexity',
    summary:
        'Import paths and module resolution conventions make recurring changes unnecessarily fragile or bypass supported package boundaries.',
    source: 'human',
    category: SignalCategoryCode.MNT,
    areas: ['repository', 'tooling'],
    architectureStyles: [],
    languages: ['typescript', 'javascript'],
    frameworks: [],
    runtimes: [],
    ecosystems: ['npm'],
    tools: ['typescript'],
    agentEnvironments: [],
    problem:
        'Deep relative imports or inconsistent aliases force consumers to depend on file layout rather than stable module contracts. The problem matters when recurring reorganizations cause widespread path churn, or cross-package imports reach private sources instead of supported public exports; path depth alone is not a defect.',
    consequences:
        'Callers coupled to internal directory structure may break during moves, while private cross-package imports can bypass intended package boundaries. Competing resolution rules across compiler, runtime and test tools can produce imports that typecheck but fail at execution.',
    detection:
        'Review representative imports, tsconfig paths, package exports, workspace boundaries and runtime/bundler/test resolution. Trace which packages own the referenced modules; identify recurring changes caused by directory moves or private cross-package access. Confirm that a supported public entrypoint or consistent alias improves a concrete dependency or maintenance problem. Exclude straightforward local relative imports and aliases that merely conceal boundary violations.',
    remediation:
        'Prefer supported package entrypoints for inter-package access. Introduce narrowly scoped aliases for repeated internal paths only after checking compiler, runtime, bundler, test runner and editor configuration; TypeScript paths alone do not rewrite emitted imports. Migrate imports in bounded batches and run builds and test suites exercising resolution. Preserve short, clear relative imports when they remain the simpler option.',
    exceptions:
        'Local relative imports are often the clearest contract; a small codebase may need no alias. Existing package imports or native workspace resolution can already solve the concern. Alias configuration that obscures ownership or accesses private modules is not an improvement.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
