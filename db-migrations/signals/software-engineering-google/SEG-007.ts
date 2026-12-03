import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-007.md (original ID SEG-007). */
const signal = {
    slug: 'new-dependencies-on-an-actively-deprecated-interface',
    name: 'New Dependencies on an Actively Deprecated Interface',
    summary:
        'An established migration continues acquiring new consumers because deprecated use is not reliably distinguished or restricted at relevant change boundaries.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['dependencies', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A repository is actively migrating away from a deprecated interface, service, library or configuration contract, but newly written code continues adopting it even where a supported replacement is available. Existing examples and permissive imports or dependencies can make the obsolete path appear canonical. Unlike deliberately retained old consumers during a transition, **new adoption** can expand the migration's scope faster than it is reduced.",
    consequences:
        '- Migration completion moves farther away; new modules add compatibility and regression obligations to a path intended for removal.\n- Agents repeatedly copy obsolete examples and misdirect future work, causing divergent APIs and unnecessary dependency chains.\n- A later removal becomes riskier because the deprecated system acquires additional operational reliance.',
    detection:
        "1. Establish a verifiable _active_ deprecation decision: deprecated annotations, an authoritative migration guide, issue/PR milestone, dependency-visibility policy or a clearly published removal plan. Identify supported replacement(s), scope and effective date.\n2. Inspect new or modified dependency edges, imports, routes or generated templates **after** the deprecation decision. Determine whether eligible new consumers introduce obsolete uses without an authorized compatibility need.\n3. Check compiler warnings, static analysis rules, package visibility checks and import restrictions to establish whether the project's existing prevention policy works. Distinguish passive references in old consumers and code excluded from migration scope.\n4. Report a confirmed new dependency with meaningful migration impact or a reproducible gap in a _declared required_ prohibition. Do not infer that every old API is deprecated, or that a warning alone implies a ban.\n\n**Boundary:** AR-019 addresses old paths left reachable _after a migration has been declared complete_; AR-011 concerns compatibility retained without a supported consumer requirement. This signal concerns **expanding new adoption while a documented transition is underway**. SEG-004 may cover a generic missing rule enforcement; prefer this migration-specific signal when the underlying problem is deprecated usage.",
    remediation:
        'Migrate inappropriate new callers to the supported replacement; make new code paths and examples reference the replacement. Configure proportionate deprecation annotations, actionable lint/static-analysis diagnostics, import restrictions or dependency rules for newly introduced uses, while preserving approved existing consumers until their migration is safe. Track remaining references and exceptions separately from new adoption. Ensure the replacement is functional and migration instructions are discoverable before enforcing the restriction.',
    exceptions:
        'A deprecated API can be the only compatible choice for supported older clients, versioned releases, rollback paths or staged rollouts. Some deprecation notices are advisory rather than prohibitions. Temporary dual adoption with an explicit owner, sunset and technical reason may be appropriate. Do not flag old references solely because they still exist or force an unsafe migration when the replacement is unavailable.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
