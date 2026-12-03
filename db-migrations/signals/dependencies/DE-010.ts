import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-010.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-abandoned-dependency-reliance',
    name: 'Abandoned Dependency Reliance',
    summary: 'Critical functions rely on unmaintained libraries without evaluating continued risk.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['dependencies'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A dependency needed for a consequential supported feature no longer has a credible path for receiving necessary security, platform or compatibility fixes, and the consuming project has not assessed or mitigated that obligation. Inactivity alone is not abandonment: mature code can be stable, while an actively released project can still lack the support guarantee required by a consumer.',
    consequences:
        '- A necessary security or platform update can become blocked by an unavailable upstream fix or unsupported runtime.\n- A critical service may accumulate expensive emergency patching, incompatible forks or forced replacement work without time to validate behavior.\n- Unsupported compatibility assumptions can persist unnoticed until a mandatory ecosystem migration.',
    detection:
        "1. Identify a dependency used by a material path and the application's actual support horizon: runtime upgrades, security patch expectations, API/ABI compatibility and operational criticality.\n2. Verify evidence of an unmet support obligation: upstream archival or explicit end-of-support, unresolved material vulnerabilities, incompatibility with a required platform, or a needed fix with no maintained release path. Examine release and issue history but never treat a low commit count as decisive.\n3. Determine whether an internal maintainer, supported fork, vendor contract, safe patch policy or existing replacement/migration plan already provides a credible path.\n4. Explain the particular exposed operation or blocked update, not merely a popularity judgment. Separate initial provenance/trust assessment (DE-003) from ongoing inability to maintain a dependency.\n\nChapter 21's compatibility and import considerations concern long-term maintenance _costs and commitments_, not an assumption that frequently changing dependencies are automatically safer.",
    remediation:
        'First clarify the supported runtime/security obligations and assign ownership for the dependency. Where risk is concrete, upgrade to a maintained compatible release, adopt a trustworthy maintained fork, provide a narrowly scoped internal patch with tests, isolate the dependency, or migrate to an alternative behind an owned interface. Preserve the required behavior through contract/integration tests and verify the planned upgrade or replacement against production constraints. Do not replace a reliable library merely to increase release frequency.',
    exceptions:
        'Stable low-change libraries can remain acceptable when their interfaces and security surface are understood and a suitable patch or retirement path exists. Isolated archival tools, reproducible one-off builds and consciously time-bounded legacy systems have different maintenance needs. A published end-of-life date is an investigation trigger, not proof of unacceptable risk without a consequential support requirement.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
