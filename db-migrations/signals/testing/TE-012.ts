import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-012.md; original ID TE-012. */
const signal = {
    slug: 'excessive-mocking',
    name: 'Excessive Mocking',
    summary: 'Mocks replace so much real behavior that tests chiefly verify their own assumptions.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Mocks stand in for nearly every relevant collaborator rather than isolating necessary dependencies. The discrepancy appears when tests inspect call order, specific collaborator methods or transient private representations instead of verifying a behavioral boundary. Such implementation-coupling differs from tests that intentionally enforce a public protocol or critical side-effect interaction.',
    consequences:
        '- A test can pass while integration assumptions are wrong. Maintaining internal call expectations during harmless refactoring increases churn while a real behavior regression may go unnoticed if the expected mocks still fire.',
    detection:
        "Identify the SUT's contract and list substituted collaborators. Classify each double by purpose: a dummy is unused, a stub supplies indirect input, a spy captures required output, a mock verifies interaction, and a fake provides alternate behavior. Determine whether the _behavior under test_ was replaced, whether a mock's prescribed responses make the result self-confirming, or whether consequential real wiring lacks a representative check.\n\nThe number of doubles does not prove excess. Focused layer tests may appropriately replace expensive, unavailable or irrelevant dependencies. For a real database guarantee hidden by a fake use SQLA-025; for incidental call-order checks use TE-011. Confirm material loss of assurance before reporting.\n\n**Collaborator boundary check (Khorikov, Chs. 2 and 5):** Classify each substituted dependency: a deterministic in-memory domain collaborator, a shared mutable resource, an application-managed out-of-process store or an independently controlled external service. When mocks replace meaningful domain operations and tests primarily verify internal call choreography, ask whether a behavior-focused test of the real in-memory graph would detect a regression more reliably. For externally significant commands such as notifications, a recording mock may be the appropriate assertion surface. Do not infer a problem from the number of mocks alone; the London and classical styles make different, legitimate trade-offs, and expensive or nondeterministic dependencies may require substitution.\n\n**Meaningful substitute boundary (Khorikov, Chs. 8–9):** Determine who controls the dependency and which effects constitute the system's promised external contract. A managed private database is usually better exercised in a dedicated real integration test of final persisted state; a third-party email or message bus may legitimately be replaced by a recording test double. Mocking a vendor SDK directly can bind tests to SDK calls instead of the application's stable protocol boundary. Prefer a narrow owned adapter when it preserves a real external contract, and test the adapter separately. Multiple mocks are justified if multiple independent outward effects belong to one scenario; neither exactly one mock nor a universal 'mocks only in integration tests' ban is a reliable signal.\n\n**Partial concrete-class stubs (Khorikov, §11.5):** Inspect a test that uses call-through/partial mocking (for example, overriding a virtual I/O getter while retaining the concrete class's calculations). Determine whether the class both performs meaningful domain calculations and reaches an external service, requiring the test to patch only one responsibility. Where this is unnecessary coupling, isolate a narrow data gateway and test the calculation on ordinary inputs, keeping separate gateway integration coverage. A test double targeting a stable documented virtual contract or legacy seam can be intentional; neither every concrete mock nor every virtual method is evidence of a defect.\n\n**Over-stubbing countercheck (Software Engineering at Google, Chapter 13):** inspect whether a test configures extensive, call-specific stub responses for logic that could instead execute reliably with the real collaborator or a simpler reusable fake. Evaluate how many independent contracts the test itself pretends to implement and whether a change in collaborator API behavior could leave the test green. Use real implementations when practical; fakes or interaction checks remain appropriate at slow, external or side-effect boundaries. If a specific reusable fake violates the real API contract, prefer SEG-006; this signal concerns broad unnecessary substitution even when no concrete mismatch has yet been demonstrated.",
    remediation:
        'Keep the actual SUT behavior real; replace only dependencies outside the tested boundary using the least complex double that provides necessary control or observation. Make relevant responses/failures explicit, and ensure a dummy fails when unexpected use would mask a contract breach. For a significant cross-component or external guarantee, retain an appropriately scoped real-boundary test. Do not convert every unit test into an end-to-end test to avoid mocks.',
    exceptions:
        'Isolation with mocks is appropriate for costly, nondeterministic or unavailable services. A collaboration test is legitimate when the externally required contract is itself an interaction, such as authorization invocation or an idempotent payment call, and the test verifies that contract rather than incidental wiring.',
    supportingPublications: [
        'software-engineering-at-google',
        'unit-testing-principles-practices-patterns',
        'xunit-test-patterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'unit-testing-principles-practices-patterns',
    'xunit-test-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
