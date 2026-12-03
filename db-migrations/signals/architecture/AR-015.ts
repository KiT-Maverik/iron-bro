import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'multiple-sources-of-truth',
    name: 'Multiple Sources of Truth',
    summary:
        'A changeable fact or invariant is independently maintained in multiple places, allowing its definitions to drift.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['repository', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `One logical fact, order, schema, policy or invariant has two or more independently edited representations without a reliable synchronization contract. Examples include separately maintained runtime validation and static types, copied numeric limits in code and documentation, or duplicated ordering lists. The representations need not be textually identical: they are duplicates when they claim authority over the **same changeable fact**.

A domain fact, identity, schema or invariant is manually declared and maintained in multiple locations without a reliable derivation or verification relationship. Separate changes can silently diverge because no representation is established as the authoritative contract.`,
    consequences: `- A change can update one representation while leaving another stale, producing inconsistent validation, generation, routing or documentation.
- Consumers may rely on different answers depending on which copy they read, making failures appear environment- or entrypoint-dependent.
- Reviews and agents must manually reconcile competing definitions instead of checking one owning contract.

- A change to one source may leave types, validation, generated configuration or documentation inconsistent, producing behavior differences that local checks do not detect.
- Agents and maintainers cannot reliably determine which definition governs new work, increasing investigation and update effort.`,
    detection: `Locate every editable representation of the same fact, schema, order, permission or lifecycle rule. Trace source-of-truth ownership and update paths for code, generated artifacts, configuration, static types, schema validators, scripts and runtime consumers. Reproduce a concrete divergence or demonstrate an unguarded independent edit that can violate a required invariant. Distinguish independently meaningful domain models and intentionally denormalized read copies with explicit synchronization. Compare documented generation, schema sharing and reconciliation before alleging duplication.`,
    remediation: `Assign a canonical owner and derive secondary views, validators or generated files deterministically where practical. At legitimate synchronization boundaries, add explicit versioning, transactional constraints, reconciliation and tests for divergent cases. Migrate consumers incrementally; avoid forcing incompatible lifecycle/ownership semantics into one shared abstraction.`,
    exceptions: `Cached projections, independent bounded contexts, replicated read models and audited snapshots intentionally contain multiple representations when update direction, freshness and conflict handling are defined. Identical-looking data with different semantics is not one logical truth. A shared generator is not automatically preferable if it creates worse coupling.`,
    supportingPublications: [
        'secure-by-design',
        'refactoring-databases',
        'software-engineering-at-google',
        'designing-data-intensive-applications',
        'release-it-1e',
        'your-code-as-a-crime-scene',
        'clean-code-1e',
        'clean-code-2e',
        'agent05-github-3da62bf3fcfd2034de41f30d920d2739e566171f-skill-md-1i802mu',
        'working-effectively-with-legacy-code',
        'sql-antipatterns',
        'agent05-github-about-lessons-in-spec-coding-md-19suyzc',
        'a-philosophy-of-software-design',
        'agent05-github-ch-types-type-entire-functions-md-14z6tv1',
        'agent05-github-ch-types-map-between-types-md-k0t1hy',
        'agent05-github-ch-recipes-values-in-sync-md-18c1p97',
        'agent05-github-ch-design-jsdoc-repeat-md-1j07i2n',
        'agent05-refactoring-design-patterns-observer-qo8xld',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'refactoring-databases',
    'software-engineering-at-google',
    'designing-data-intensive-applications',
    'release-it-1e',
    'your-code-as-a-crime-scene',
    'clean-code-1e',
    'clean-code-2e',
    'working-effectively-with-legacy-code',
    'sql-antipatterns',
    'a-philosophy-of-software-design',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
