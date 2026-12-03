import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-008.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-incorrect-dependency-classification',
    name: 'Incorrect Dependency Classification',
    summary: 'Runtime and development dependencies are assigned to inappropriate dependency groups.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['dependencies', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Runtime code depends on packages placed only in development groups, or dev tools ship as runtime dependencies. In TypeScript projects, the compiler can be incorrectly installed as a production dependency even when it is needed only to build or type-check code; type-only `@types` packages can similarly inflate consumer installs when they are not part of a shipped declaration contract. Classify based on the _actual published and runtime dependency requirements_, not the package name alone.',
    consequences:
        "- Production-only installations can omit a package needed by executed JavaScript, causing module-resolution failures.\n- Shipping build-only tooling as a production requirement increases installation, update and supply-chain maintenance without corresponding runtime value.\n- Published `.d.ts` contracts may reference types absent from a downstream consumer's dependency graph; the JavaScript can load while the consumer's TypeScript build fails.",
    detection:
        'Compare actual runtime imports and build/declaration requirements against `dependencies`, `devDependencies`, `peerDependencies`, and published package behavior. For TypeScript and `@types/*`, check whether the consumer actually needs the compiler or declarations at runtime, whether published `.d.ts` files import external types, and whether a dependency is intentionally provided as a peer. Reproduce a production-only installation or consumer type-check failure where relevant; do not flag a package merely because it appears in a particular dependency group.\n\n**Project compiler and declaration dependencies (Effective TypeScript, Item 65):** keep a reproducible project-local TypeScript compiler in `devDependencies` for builds and type checks, rather than relying on a globally installed version. Move `@types` packages that are only development-time checks to `devDependencies` where downstream packages do not need them to consume the published declarations. Preserve required runtime libraries, public type dependencies and peer contracts; a blanket `@types` move can break consumers when exported declarations reference those types.',
    remediation:
        'Classify each dependency by where it is **consumed**, not by its name: packages imported by shipped JavaScript normally belong in `dependencies` (or a deliberately declared peer contract); local compilers, linters, test tools and development-only `@types` belong in `devDependencies`. For published libraries, inspect generated `.d.ts` files and package exports: type dependencies visible to consumers must remain available through an appropriate direct or peer dependency, even if the package itself is not executed at runtime. Verify with a clean production-only install and a separate minimal downstream consumer type-check as applicable. Account for deployment platforms that install build tools before packaging.',
    exceptions:
        'Some production environments intentionally compile TypeScript or run a build at deploy time, making build tooling part of that deployment stage; distinguish build-image requirements from final runtime dependencies. A public declaration can legitimately depend on external type packages. Workspace hoisting, peer contracts, bundled declarations and platform-specific packaging may require a different group; confirm actual consumer behavior before moving dependencies.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
