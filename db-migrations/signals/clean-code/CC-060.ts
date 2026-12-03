import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-060.md; database identity is allocated on import. */
const signal = {
    slug: 'reusable-component-lacks-a-consumer-controlled-release-contract',
    name: 'Reusable Component Lacks a Consumer-Controlled Release Contract',
    summary:
        'An independently reused library or component exposes its consumers to unannounced, unversioned changes without a reliable way to select, test, or defer a compatible release.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['dependencies', 'repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A package, library, plugin, SDK, or other independently reused component changes underneath its consumers without a coherent **versioned release contract**. Dependents may resolve an always-moving branch, overwrite an existing artifact version with different bytes, load an unpinned remote module, or consume an internal build output that is replaced without a discoverable compatibility or release policy. When a change breaks a supported consumer, that consumer cannot reliably select its prior compatible release or understand what changed.\n\nChapter 20's **Reuse/Release Equivalence Principle (REP)** states that a unit intended for reuse must also be a unit that can be released coherently, with recognizable versions and information about changes. This signal concerns a demonstrably **uncontrolled producer-to-consumer release boundary**, not every missing CHANGELOG or a command to adopt Semantic Versioning specifically.",
    consequences:
        "- Two builds using the supposedly same dependency reference can obtain materially different behavior.\n- Consumers cannot defer, pin, test or roll back an incompatible provider change independently.\n- Compatibility regressions require emergency coordination because the producer's reusable API has no stable released unit.\n- Revalidation and incident diagnosis lack a trustworthy mapping between consuming revision and provider behavior.",
    detection:
        "Identify a component with at least one genuine independent consumer, including an external repository, deployable service, plugin host or separately built package. Trace how its artifact is produced, identified, distributed and selected by the consumer. Look for mutable tags without immutable artifact provenance, overwritten version identifiers, unversioned shared outputs, branch-head imports or undocumented breaking exports. Check an actual producer change and demonstrate that a supported consumer could receive an incompatible revision without explicitly changing its selected contract or without being able to restore a prior artifact. Compare package registries, digest pins, lockfiles, versioned contracts and coordinated release processes already in place; an automatically published latest build can coexist with stable, consumer-selectable versions.\n\nDifferentiate **DE-009** (a consumer's dependency resolution is not reproducible because of its own lockfile/range policy), **CC-052** (repeated same-reason changes straddle independently released components), **CC-053** (a release group forces unrelated features on consumers), and **CC-051** (dependency cycles). Select the cause actually demonstrated: do not report both this signal and DE-009 merely because a build is nondeterministic.",
    remediation:
        'Define a stable, addressable release unit for the reusable component, such as an immutable package version, release tag bound to a specific artifact digest, or versioned API/contract. Make the selected release discoverable to consumers and retain a supported previous version where compatibility obligations require rollback. Publish proportionate compatibility and migration information for impactful changes; verify representative consumer integration against the versioned artifact and the intended upgrade path. Maintain one source of truth for component version and artifact identity, and do not split a cohesive package purely to increase the number of releases.',
    exceptions:
        'A monolithic application that builds all components from one immutable revision may intentionally have no independent component versioning. Workspace dependencies within a lock-stepped release can be correctly and reproducibly selected as a unit. Disposable prototypes, explicitly ephemeral nightly channels and deliberate continuous-deployment contracts may opt into rolling changes, provided consumers understand that contract and retain appropriate recovery mechanisms. Missing formal release notes or use of calendar versions, commit SHAs or tags is not by itself a defect: the finding requires a real independent consumer and a material uncontrolled-change risk.',
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
