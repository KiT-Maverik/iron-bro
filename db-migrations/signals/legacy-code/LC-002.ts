import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/legacy-code/LC-002.md; PostgreSQL owns identity. */
const signal = {
    slug: 'legacy-code-hardwired-infrastructure-prevents-isolated-execution',
    name: 'Hardwired Infrastructure Prevents Isolated Execution',
    summary:
        'Focused behavior cannot run without unrelated databases, networks, devices or application startup because essential seams are missing.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['tests', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Independently relevant logic cannot be instantiated or executed without bringing up external systems, concrete UI infrastructure or substantial transitive collaborators **that its intended regression guarantee does not need**. Constructors may open sockets, production operations may create database connections or an operation may call a non-substitutable global function. This is Feathers's _separation_ problem, not proof that all environmental dependencies are inappropriate.",
    consequences:
        '- Focused regression checks are slow, unreliable or unavailable because constructing the subject performs unrelated I/O or demands a complex environment.\n- Agents test through broad application entrypoints and struggle to localize failures.\n- Later changes propagate setup, deployment and lifecycle coupling into otherwise independent code.',
    detection:
        "Choose an independently meaningful behavior and trace the shortest executable test path. Inspect constructors, static initializers, service locators, concrete SDK objects, global calls and transitive collaborators. Identify the **specific** unnecessary database, device, network or UI prerequisite; confirm that existing module overrides, factories or test infrastructure do not already provide a suitable seam.\n\nMeszaros's Dependency Injection and Dependency Lookup provide alternative substitution points; a Humble Object can separate domain decisions from a UI/process boundary. Feathers's Parameterize Constructor, Adapt Parameter and Extract Interface target different obstacles (expensive construction, unusable parameter type, or need for a narrower collaborator interface). Inspect what actually blocks focused execution rather than prescribing an interface for every dependency.\n\nIf the code can execute but a required side effect cannot be observed, use LC-001. TE-006 describes broader decomposition and testability concerns. This signal requires a material, unrelated infrastructure requirement, not the mere use of a vendor API, a procedural function or a dependency-heavy but economically justified integration test.",
    remediation:
        'Introduce the smallest practical test seam at the blocker: supply an existing collaborator through a constructor or parameter, isolate external operations behind an adapter, use a controlled dependency lookup, or extract cohesive logic from a UI/transaction entry point. Preserve production behavior and the actual composition path, especially in legacy code lacking characterization coverage. Test independent logic with a meaningful substitute and retain an integration check of real wiring and resource lifetimes. Avoid one-to-one wrapper layers that add no independent application contract.',
    exceptions:
        'The chapter first presents a testable C routine with controllable inputs and observable struct mutations, then contrasts it with external-I/O calls. Do not diagnose absent object orientation or a procedural function as a failure: confirm an actual unnecessary infrastructure requirement on the specific behavior under test.\n\nIntegration boundaries genuinely depend on databases, hardware or network protocols and should be tested against realistic systems. A fast ephemeral service may be an economical and reliable test fixture. Direct construction of cheap immutable values and tightly cohesive operations is normally appropriate; absence of an interface alone is not a defect.',
    supportingPublications: ['xunit-test-patterns', 'working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'xunit-test-patterns',
    'working-effectively-with-legacy-code',
] as const satisfies readonly SignalSetSlug[];
export default signal;
