import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-001.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-unjustified-dependency-introduction',
    name: 'Unjustified Dependency Introduction',
    summary:
        'A newly integrated dependency duplicates available capabilities or demonstrably conflicts with current project requirements.',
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
    problem:
        "A newly integrated package, component or vendor product duplicates sufficient existing capabilities, provides no required functionality, or conflicts with material deployment or interoperability requirements. Investigate observable behavior and cost: the absence of a written evaluation alone does not establish that the addition was unjustified. This includes the book's _Boat Anchor_ case **only when the unsuitable technology is actually integrated into repository-visible code or configuration**, not merely because it was purchased or proposed.",
    consequences:
        '- An unnecessary dependency adds security, licensing, update and compatibility work without a corresponding capability.\n- An unsuitable vendor package can force workarounds, adapter code or deployment constraints that are harder to maintain than a supported alternative.',
    detection:
        "**DI container dependency (van Deursen & Seemann, Ch. 12):** For a new container library, compare requirements for auto-registration, scope validation, composition testing and framework integration against the project's built-in DI or straightforward manual composition. Check actual installation, imports and registrations before claiming unwanted dependency complexity. The authors explicitly acknowledge that mature third-party containers can be valuable; vendor preference or the number of third-party libraries alone does not prove adoption was unjustified.\nIdentify a newly added library or integrated component in manifests, lockfiles, imports, registrations and startup configuration. Compare its used functionality against existing dependencies, built-ins and the project's actual requirements. If alleging a _Boat Anchor_, demonstrate a mismatch or concrete maintenance cost in the implemented path, not merely an expensive procurement decision. Check legitimate capability, support, interoperability and organizational constraints before reporting; the project may rationally prefer a maintained dependency over bespoke code.",
    remediation:
        'Reuse suitable built-ins or existing packages when they meet the contract; remove an unneeded dependency and its transitive configuration after checking runtime registration and build scripts. For an unsuitable but actively used component, evaluate a supported alternative through a scoped migration or proof-of-concept and preserve required compatibility boundaries. Do not replace a mature dependency without weighing operational and migration costs.',
    exceptions:
        'A new package may be justified by stronger correctness, support, security, interoperability, maintenance economics or deliberate platform standardization. A package merely present but provably unused is more precisely DE-006. Poor workload fit of a technology already established across a system is independently assessed by APB-003; do not create overlapping findings for one decision.',
    supportingPublications: ['antipatterns-1998', 'dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'antipatterns-1998',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
