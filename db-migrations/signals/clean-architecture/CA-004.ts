import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'stable-components-constrained-by-volatile-dependencies',
    name: 'Stable Components Constrained by Volatile Dependencies',
    summary:
        'A heavily depended-on component points at change-prone implementation modules, spreading avoidable coordination and release pressure into otherwise stable consumers.',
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
    problem: `A package with many dependent components, a strong compatibility obligation or an intentionally stable architectural policy directly depends on **frequently changing, weakly depended-on implementation modules**. Their routine changes can therefore force edits, compatibility coordination, redeployments or retesting throughout the larger dependent graph. A related high-risk case is an actively volatile **concrete** contract with very many dependents and no practical extension boundary. The problem is observable change propagation relative to component responsibility and volatility, not a raw metric violation.`,
    consequences: `- Small implementation changes ripple into supposedly stable packages and their consumers, making volatile work harder to release.
- Shared policies become difficult to extend safely because they depend on concrete details that must be modified.
- Testing or deployment of stable components requires unexpectedly broad integration and compatibility checks.`,
    detection: `**DI case-study graph (van Deursen & Seemann, Chs. 2–3):** Compare the dependencies among domain, presentation and data-access components rather than accepting a layer diagram at face value. When a domain package directly requires concrete persistence/framework modules, assess whether the resulting dependency arrow makes a supposedly reusable/stable policy change with a volatile driver. The book's inverted design illustrates one legitimate repair—domain-owned ports implemented by outer adapters and composed at the entry point. This does not establish that every small CRUD app needs a separate interface for every repository.

1. Choose a component with an established stability/compatibility promise and inspect its directed **source and release dependency graph**. Identify the modules it imports and which consumers depend on it.
2. Compare its actual changes and update obligations with those of its dependencies. The chapter's fan-in/fan-out heuristic uses \`I = fanOut / (fanIn + fanOut)\` with the convention that lower \`I\` indicates a position that is harder to change. If measured, state the exact counting unit and scope; **do not treat \`I\` as actual historical change frequency**.
3. Trace an actual or credible upcoming change in a concrete/volatile dependency and identify unnecessary blast radius through the stable component and its consumers. Ask whether a small stable contract, adapter, implementation selection at composition, or a different component ownership boundary would keep the volatility local.
4. Examine abstraction and concrete behavior. A highly depended-on but nonvolatile standard library is a valid counterexample, even where its abstractness ratio \`A\` is low. A package full of unused interfaces may instead be **AR-009** / dead abstraction, not an inverse-stability dependency error.

Distinguish from **CC-009** (a base abstraction directly coupled to derivatives), **CA-003** (a structural dependency _cycle_), **CA-001** (consumers bound to capabilities they do not use) and **AR-009** (speculative abstraction). Prefer one documented cause.

**Policy-level check (Chapter 19):** in a supported core operation, compare the expected change cadence of data transformation policy with that of input/output adapters. The book's encryption example separates a higher-level translation/encryption policy from changing console I/O; its desired source dependencies point toward the core even while runtime data travels inward and outward. Verify a real volatile-to-stable dependency mismatch rather than assuming every domain operation changes less frequently than all drivers.`,
    remediation: `At a justified component boundary, define a stable consumer-owned contract for the required behavior and move volatile implementation selection to composition-facing code, then update dependency direction so the changing implementation depends on that contract. Where appropriate, relocate classes to components that share real change drivers. Preserve supported public APIs and test the representative change path to verify reduced coordination. Resist package-per-interface splitting and unnecessary abstraction when the existing module is stable and used coherently.

Preserve stable policy contracts and let replaceable transport or storage adapters depend on them, rather than importing driver-specific operations into the policy. Where the source flow is already inverted through meaningful contracts, do not demand another abstraction layer merely to reproduce the book's diagram.`,
    exceptions: `A stable low-level library can legitimately be highly depended on and entirely concrete when it almost never changes (the book cites string utilities). Some packages are deliberately deployed together or maintained under one change contract. The chapter's \`I\`, \`A\` and \`D = |A+I−1|\` metrics are imperfect structural heuristics, **not** automatic pass/fail gates or precise forecasts of developer cost. Where \`fanIn + fanOut = 0\`, \`I\` is undefined and must not be silently treated as zero. A single upward edge or high/low score without real consequence is not a finding.`,
    supportingPublications: ['clean-architecture', 'dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-architecture',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
