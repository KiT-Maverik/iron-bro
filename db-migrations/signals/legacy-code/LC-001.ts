import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/legacy-code/LC-001.md; PostgreSQL owns identity. */
const signal = {
    slug: 'legacy-code-unobservable-external-side-effects',
    name: 'Unobservable External Side Effects',
    summary:
        "A component's consequential effects cannot be verified without inspecting live infrastructure because its effect boundary cannot be observed or replaced.",
    source: 'ai',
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
        "A component performs consequential operations through hardware, network endpoints, display devices, global routines or other external collaborators, but no stable test boundary exposes the intended effect. Executing the component can be possible, yet a focused test cannot determine **which operation or output it requested** without real devices, packet sniffing or a whole-system test. This is Feathers's _sensing_ problem; it is distinct from being unable to execute the component at all.",
    consequences:
        '- Important transformation and orchestration behavior remains difficult to assert and regressions are diagnosed only at a distant integration boundary.\n- Tests require fragile infrastructure observations or resort to assertions unrelated to the intended behavior.\n- Engineers may incorrectly conclude that only slow, environment-specific end-to-end tests can protect the behavior.',
    detection:
        "Identify a _specified external effect_ (command, notification, displayed output, persistence request) and trace the responsible business logic to its actual boundary. Establish whether a focused test can capture the meaningful request or result without running irrelevant devices, network services or full UI infrastructure. Check both execution and observation: a no-op fake may let code run yet prove nothing about a required command.\n\nFeathers distinguishes a missing _sensing_ point from inability to instantiate/run the component (LC-002). His interception/pinch points and parameter-adaptation examples offer ways to observe several effects through a narrow seam; Meszaros's Humble Object separates consequential logic from difficult UI/process/transaction boundaries. Confirm the proposed seam actually exposes the contractual effect rather than incidental private calls.\n\nDo not flag a void method merely for lacking a return value, or demand new interfaces if existing integration/contract tests already verify the important behavior at an acceptable cost. TE-039 covers missing assertions when an adequate observation point already exists.",
    remediation:
        "Introduce the smallest useful observable boundary—recording callback, injected collaborator, narrow adapter or cohesive extracted logic—where a meaningful effect can be inspected in a focused test. Assert the command's important parameters/outcome, not incidental invocation choreography. Retain a real-boundary integration or smoke check for adapter protocol, wiring and actual external behavior. Avoid test-only public APIs or elaborate mock layers without a distinct assurance benefit.",
    exceptions:
        'Real-device, contractual, visual or end-to-end behavior may be the very contract being tested, in which case real integration tests are appropriate. Pure transformations that already expose their outputs do not need fake collaborators. Adding a seam solely to check incidental internal call order may make tests more brittle, not safer.',
    supportingPublications: ['xunit-test-patterns', 'working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'xunit-test-patterns',
    'working-effectively-with-legacy-code',
] as const satisfies readonly SignalSetSlug[];
export default signal;
