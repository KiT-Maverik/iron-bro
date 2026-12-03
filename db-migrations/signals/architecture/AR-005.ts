import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'insufficient-functional-decomposition',
    name: 'Insufficient Functional Decomposition',
    summary:
        'Functions, utilities or modules combine independently meaningful responsibilities without suitable interfaces or boundaries.',
    source: 'human',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A function, component or module combines separable responsibilities that have distinct inputs, invariants, dependencies or reasons to change, yet callers and maintainers must treat them as one unit. The defect is harmful coupling between independent decisions, not code length or the presence of multiple statements.`,
    consequences: `- Changes to one responsibility require inspecting and retesting unrelated behavior, increasing regression risk and review scope.
- Dependencies needed by one concern are dragged into otherwise independent callers and tests, increasing setup and coupling.
- Failure diagnosis becomes less local: an agent must navigate a larger mixed execution path to locate which responsibility violated its contract.`,
    detection: `Trace representative features and fixes through the relevant module, its callers and focused tests. Identify operations performing different kinds of work—e.g. domain decisions, persistence, formatting, transport, policy and orchestration—and map their distinct dependencies and ownership. Confirm that a specific change to one concern forces review or modification of unrelated behavior, prevents a useful test seam, or makes invariant enforcement fragile. Use representative diffs, dependency graphs and change-history evidence where available, excluding formatting, generated code and normal cohesive feature growth. Compare likely split points against transaction, ordering, consistency and performance boundaries: a single transaction coordinator can legitimately orchestrate several steps. Do not report based solely on LOC, indentation, number of branches or a single large class. Distinguish AR-006 (inconsistent conventions), AR-009 (unjustified abstractions), AR-026 (pass-through layers) and YCS-001 (churn plus difficult structure).`,
    remediation: `Keep one meaningful orchestration responsibility at a clear entrypoint; extract independently evolving domain decisions or I/O adapters behind cohesive APIs with explicit data ownership and minimal coupling. Begin with characterization tests and observable invariants, then split one seam at a time, migrate consumers and verify outputs, error paths, performance and transactional behavior. Reuse stable domain concepts instead of tiny single-use wrappers, arbitrary class quotas, speculative interfaces or cross-process splits. If a costly separation harms consistency, retain the cohesive unit and isolate only its hardest-to-test decisions.`,
    exceptions: `Long algorithms, complicated but cohesive domain operations and intentional transaction or ordering coordinators need not be broken apart. Separating naturally coupled responsibilities can add indirection, network failure modes or validation drift. A documented, low-change module with strong tests and no meaningful independent responsibilities may be best left intact.`,
    supportingPublications: [
        'secure-by-design',
        'refactoring-databases',
        'unit-testing-principles-practices-patterns',
        'release-it-1e',
        'your-code-as-a-crime-scene',
        'clean-code-1e',
        'clean-code-2e',
        'clean-architecture',
        'agent05-github-3da62bf3fcfd2034de41f30d920d2739e566171f-skill-md-1i802mu',
        'software-architecture-patterns',
        'working-effectively-with-legacy-code',
        'a-philosophy-of-software-design',
        'antipatterns-1998',
        'dependency-injection-principles-practices-patterns',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'refactoring-databases',
    'unit-testing-principles-practices-patterns',
    'release-it-1e',
    'your-code-as-a-crime-scene',
    'clean-code-1e',
    'clean-code-2e',
    'clean-architecture',
    'software-architecture-patterns',
    'working-effectively-with-legacy-code',
    'a-philosophy-of-software-design',
    'antipatterns-1998',
    'dependency-injection-principles-practices-patterns',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
