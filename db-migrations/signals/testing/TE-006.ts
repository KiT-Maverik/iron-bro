import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-006.md; original ID TE-006. */
const signal = {
    slug: 'insufficient-testability-by-design',
    name: 'Insufficient Testability by Design',
    summary:
        'Independently meaningful behavior is embedded in larger implementations so that focused tests require unnecessary indirect execution or setup.',
    source: 'human',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Meaningful, independently testable behavior is tightly embedded in a larger function, module, UI component or infrastructure workflow, making focused verification unnecessarily difficult.',
    consequences:
        '- Tests may need broad execution paths, fixtures or mocks merely to exercise an isolated rule. Failures become harder to localize, edge cases may be harder to reach, and maintenance and execution costs increase.',
    detection:
        "- Inspect whether an independently meaningful object can be exercised with a small, controlled context. Tight implicit dependencies on persistence, global registries or unrelated services can make unit tests require a full application startup; testability often improves when collaborators are explicit and replaceable without adding a generic framework.\nIdentify a specific independent rule, transformation or orchestration contract that currently requires broad UI, service or infrastructure execution to test. Trace the necessary control inputs and observable outputs; determine whether the cost or reachability of its present test path materially limits regression protection or diagnosis. Do not infer poor testability from function size, private visibility, use of procedural code or a large import list alone.\n\nLocate the actual barrier: unrelated parent behavior, hardwired transitive infrastructure (LC-002), or an external effect with no observation point (LC-001). Meszaros's Humble Object, injection and controlled lookup and Feathers's seams or characterization tests are alternatives for different barriers. Check existing public contract and integration coverage before recommending an additional test surface; a narrow integration test can be sufficient for cohesive behavior. TE-002 concerns an unnecessarily broad *test* when a narrower test surface is already available.\n\nThe *Clean Code* and *Clean Architecture* sources distinguish independent domain/use-case policy from transport and display adapters. Where a business calculation can only be checked by logging in through a GUI or live ORM, confirm whether a coherent focused boundary would expose it; real rendering and storage still require separate integration checks. For embedded systems, verify that an off-target seam is semantically valid before substituting hardware.\n\n**Business-operation encapsulation (Khorikov, Ch. 3):** If a test (and therefore a real caller) must invoke several independently callable public methods to complete one atomic business operation—such as purchase followed by inventory reduction—trace whether skipping or reordering a call can violate a domain invariant. This is a production API design problem, not proof from the raw count of lines in a test's act phase. A legitimate multi-step protocol with separately meaningful states is an exception. Chapter 2 adds a complementary diagnostic: a disproportionately large in-memory collaborator graph needed to exercise one rule can expose coupling that replacing every node with mocks would conceal; investigate the design before recommending another mock.\n\n**Functional-core versus infrastructure boundary (Khorikov, Chs. 6–8):** For a consequential domain rule currently hidden behind filesystem access, ORM queries or a controller, identify the input data and decisions the rule genuinely needs. An explicit decision function or domain object can often be exercised with ordinary values while an outer service applies persistence and messaging effects. Check that moving the decision does not require eagerly loading an expensive or inconsistent external snapshot, creating sprawling data carriers, or stripping necessary domain invariants. The goal is a clear, independently meaningful behavior contract, not an obligatory functional architecture or one interface per collaborator.\n\n**Private business algorithm hidden in a trivial wrapper (Khorikov, §11.1.2):** If a public formatting method delegates to a complex private price calculation, inspect whether domain-critical cases can be exercised and asserted without irrelevant rendering setup. An extracted calculation abstraction may have a real independent contract; simply changing the helper to public for testing risks coupling to a replaceable implementation. **Partial concrete mocks (§11.5):** where a test must override an I/O method in the same class while retaining real calculation code, trace whether input gathering and domain decisions have unnecessarily merged into one responsibility. Preserve the real decision logic and substitute the external gateway at its actual boundary. A partial mock alone is only a clue: intentional framework extension points and stable virtual contracts can justify it.",
    remediation:
        'Separate cohesive, independently meaningful logic from orchestration only when doing so improves the ability to drive and observe a real contract. Use a narrow internal module, injected collaborator or suitable composition boundary without turning every private helper into a public production API. Preserve behavior with characterization checks when extracting legacy code, and keep integration tests for actual wiring, database or UI responsibilities. Choose the smallest intervention justified by reduced setup, better failure localization or meaningful newly testable cases.\n\nWhen the domain policy is independently meaningful, use a focused callable use-case, presenter or host-testable component while leaving actual UI, storage and hardware contracts covered by appropriately scoped integration tests.',
    exceptions:
        'Chapter 19 contrasts a C function whose inputs and observable outputs are straightforward to test with another that calls third-party I/O. Procedural implementation is not an untestability smell by itself. Report only when the particular behavior cannot be exercised or observed without disproportionate, irrelevant external dependencies.\n\nPrivate helpers with no independent behavioral contract are often best tested through their public callers. Indirect testing is appropriate when it adequately verifies the intended behavior without disproportionate setup or complexity. Do not export every internal function, test private implementation details indiscriminately, or weaken encapsulation merely to increase test coverage.',
    supportingPublications: [
        'code-complete-2e',
        'unit-testing-principles-practices-patterns',
        'release-it-1e',
        'xunit-test-patterns',
        'working-effectively-with-legacy-code',
        'sql-antipatterns',
        'jlevy-lessons-spec-driven-agent-coding',
        'clean-code-1e',
        'clean-code-2e',
        'the-clean-coder',
        'clean-architecture',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'unit-testing-principles-practices-patterns',
    'release-it-1e',
    'xunit-test-patterns',
    'working-effectively-with-legacy-code',
    'sql-antipatterns',
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
    'clean-architecture',
] as const satisfies readonly SignalSetSlug[];
export default signal;
