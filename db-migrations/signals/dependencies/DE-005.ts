import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-005.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-dependency-proliferation',
    name: 'Dependency Proliferation',
    summary: 'Overlapping libraries accumulate without a coherent consolidation policy.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['dependencies', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description: 'Several packages solve the same problem and agents keep adding more.',
    problem:
        'Packages with substantially overlapping responsibilities are kept as independent direct dependencies across shared components even though the supported use cases do not require distinct implementations. The design makes library selection incidental to which agent or contributor last touched a module instead of a conscious boundary or capability decision. Mere coexistence of similar packages is not evidence without shared functionality and material integration or maintenance cost.',
    consequences:
        '- Inconsistent APIs and divergent feature behavior make changes and integration tests harder across packages.\n- Parallel update and advisory triage obligations can create avoidable maintenance and supply-chain effort.\n- Where both implementations are bundled or loaded, they can increase runtime artifact size; verify that this actually happens rather than inferring it from package count.',
    detection:
        '1. Inventory the **resolved** dependency graph and direct imports by the capabilities used (routing, validation, HTTP, dates, logging, etc.), not by library names alone.\n2. Trace actual consumers to determine which APIs, versions and platform constraints each library serves; identify duplicated behavior at a shared boundary, not merely two packages in the workspace.\n3. Look for observable divergence: duplicated adapters, inconsistent validation/serialization results, split training/docs, conflicting peer ranges or expensive parallel security upgrades. Check the associated tests and deployment artifacts.\n4. Compare consolidation with deliberate isolation, phased migration and the current maintenance budget. Do not conflate this signal with an *unused* package (DE-006) or a single unjustified introduction (DE-001).',
    remediation:
        'For overlapping consumers, choose a supported default based on their real requirements, consolidate imports incrementally behind minimal adapters when needed, and remove obsolete direct packages and configuration with lockfile updates. Verify behavior, bundle/runtime linkage, public API compatibility and relevant integration tests after each move. Retain distinct libraries when their platform scope or specialized requirements justify separate ownership.',
    exceptions:
        'Specialized packages can legitimately coexist for distinct platforms, deployable units, licensing or feature requirements. Migration periods can require two implementations temporarily, with a defined compatibility and retirement plan. A consolidation that breaks consumers or creates more custom glue than it saves is not justified.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
