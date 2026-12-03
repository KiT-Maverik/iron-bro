import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'reusable-component-lacks-a-consumable-release-contract',
    name: 'Reusable Component Lacks a Consumable Release Contract',
    summary:
        'A component consumed and updated independently has no trustworthy versioned release artifact or change information, preventing consumers from choosing compatible upgrades.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['repository', 'dependencies'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A library or component is **actually consumed across independently updated teams, applications, or deployment units**, but consumers cannot identify and select a defined released version, its compatibility requirements, or its relevant changes. They instead follow mutable source branches, copy untagged artifacts, or upgrade blindly. The failure is an unusable **independent reuse/release boundary**, not the absence of per-package version numbers in every monorepo.`,
    consequences: `- A consuming application unintentionally receives new behavior when the provider advances, or is unable to pin a known compatible release.
- Independent teams must coordinate source revisions and integration timing instead of adopting a tested component version on their own schedule.
- Consumers cannot make informed upgrade and rollback decisions because the release contents and compatibility guarantees are obscure.`,
    detection: `Identify a concrete component with **at least one consumer that can integrate it at a different time**. Follow the artifact publication and installation path: is there an immutable or reconstructible release identifier, a supported compatibility contract, and usable change information? Verify whether the consumer can deliberately stay on the earlier release while the provider develops the next one. Look for actual failed pinning, unannounced breaking changes, uncontrolled shared-branch consumption, or unclear release contents. Do **not** infer a finding from a single repository version number, the absence of formal SemVer, or internal source packages that always ship together.`,
    remediation: `Create a consumer-appropriate release unit with reproducible artifacts or immutable source references, a version or equivalent compatibility identifier, and concise changelogs/release notes describing relevant behavioral and contract changes. Define a compatible-upgrade or migration policy matching the consumer environment. Keep cohesively released modules together; let independent consumers select their own integration timing. Prefer existing package-manager and release tooling to a custom publish platform.`,
    exceptions: `A single application deployed atomically from one revision may not need independently versioned internal modules. Coordinated lockstep releases, immutable commit pinning and intentionally private workspaces can provide adequate guarantees without separate package versions. A tiny stable library can have minimal release notes if supported compatibility expectations remain clear. Do not prescribe semantic versioning or public publishing unless external consumption actually demands it.`,
    supportingPublications: ['clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
