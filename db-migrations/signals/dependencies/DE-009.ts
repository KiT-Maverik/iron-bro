import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-009.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-uncontrolled-dependency-resolution',
    name: 'Uncontrolled Dependency Resolution',
    summary: 'Dependency installations are not reproducible because lockfiles or version policies are insufficient.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['dependencies', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A build or installation expected to resolve a stable dependency graph instead depends on mutable selections, remote artifacts or registry state without an effective lock, integrity/provenance guarantee or equivalent deterministic resolution policy. The same source revision may therefore consume different dependencies without an intentional update. Merely declaring version ranges in a published **library** is not evidence of a defect; the concern is an unmet reproducibility contract at the installation or release boundary.',
    consequences:
        '- Rebuilding the same revision can select behaviorally different packages, causing unexplained test drift or production regressions.\n- Supply-chain incident response and rollback become harder when the exact consumed artifact cannot be reconstructed.\n- A passing CI run may not validate the dependency bytes subsequently installed for release.',
    detection:
        "1. Identify the artifact that needs repeatable resolution: application, release image, test environment or published library. Inspect the ecosystem's actual lockfile, module checksum, vendoring, package-manager policy or equivalent dependency-selection mechanism.\n2. Trace at least one consequential direct and transitive dependency from declaration through the installer to its **resolved version and immutable content identity**. Check for floating branch references, mutable container tags, download URLs, install-time scripts or unverified remote binaries outside the lock's coverage.\n3. Compare clean resolutions of the same committed revision, or establish a concrete path by which an unchanged declaration can fetch changed bytes. Determine whether CI and production use the same resolver mode and whether relevant caches respect integrity checks.\n4. Report the specific uncontrolled dependency edge and the expected reproducibility or integrity guarantee that it violates. A hypothetical future upgrade, a semantically compatible range or the absence of a particular lockfile format is insufficient.\n\n**Boundary:** SEG-010 concerns _build-task inputs missing from cache invalidation_ after dependencies are already selected. DE-007 concerns _incompatible coexisting versions_. Chapter 21 discusses SemVer and minimum version selection as imperfect trade-offs, not mandatory package-management policies.",
    remediation:
        "For deployed applications and reproducible test/release environments, commit and enforce the ecosystem's appropriate lockfile, checksums, vendored snapshot, immutable registry digest or equivalent resolution strategy. Use frozen/CI install modes and verify that deployment consumes the intended resolved graph. Pin especially sensitive external tools or binaries by immutable identity and validate provenance where warranted. Test fresh installs from the same revision and verify that intentional updates use an explicit reviewable process.",
    exceptions:
        'Published libraries often declare compatible dependency ranges so downstream applications can resolve their own graphs; that alone is not uncontrolled deployment resolution. Deliberately rolling external compatibility tests and continuously updated snapshots are legitimate when their results are labeled and stable release candidates remain traceable. Some ecosystems achieve reproducibility without a conventional lockfile.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
