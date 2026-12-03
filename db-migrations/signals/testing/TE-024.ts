import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-024.md; source ID TE-024. */
const signal = {
    slug: 'production-component-composition-is-not-verified',
    name: 'Production Component Composition Is Not Verified',
    summary:
        'Individually tested components are connected through an unverified production assembly path that can violate consequential wiring or interoperability contracts.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Components pass focused tests in isolation, but at least one consequential runtime assembly path that connects them has no representative verification. Production wiring, registrations, routes, settings, message formats or lifecycle ownership can therefore be wrong even though every component's own tests pass. Chapter 8 distinguishes integration tests of how components communicate from business-rule unit tests and whole-system construction checks (pp. 117–118).",
    consequences:
        '- A production app can start with a missing handler, wrong dependency registration or incompatible message/serialization contract.\n- Integration failures appear only after deployment or when a human manually exercises a full workflow.\n- Mocks that satisfy internal assumptions may conceal miswired actual implementations.',
    detection:
        "Identify a consequential supported application flow that crosses a real component boundary, and map its **production** composition root, routing, dependency registrations, configuration, message shapes and lifecycle assumptions. Find the concrete class of failure that could occur at this boundary—such as a missing handler, wrong adapter, incompatible serialization or misordered initialization—and determine whether an existing boot, contract, integration, smoke or end-to-end check would detect it using the real assembly configuration or a demonstrably faithful equivalent. A component unit test with mocked peers usually does not verify production wiring.\n\nConfirm that a material connection or interoperability risk remains unverified, considering static guarantees, deployment validation and existing smoke checks. Do not demand whole-system tests solely because a project has several modules. Chapter 8 (pp. 117–118) distinguishes checking component choreography and assembly from repeating business-rule tests. Differentiate CC-032 (third-party API semantics), TE-006 (testability of isolated behavior) and CC-023 (general unprotected critical behavior); one wiring defect should yield one principal signal.\n**Real-composition fidelity check (Software Engineering at Google, Chapter 14):** trace a consequential cross-component behavior tested only through isolated implementations. Establish whether the production-relevant service binaries, configuration, serialization, network boundaries or lifecycle rules are assembled and exercised in any validation path. Where full production deployment is too costly, a focused contract or representative integration test can cover the specific interoperability risk. Verify the actual composition hazard rather than demanding that every unit test become a networked end-to-end test. A mismatched fake's semantics belong primarily to SEG-006.",
    remediation:
        'Add a compact integration/assembly smoke test for the identified path, exercising real registrations and representative communication while replacing unrelated expensive services at stable boundaries. Check essential route resolution, configuration, message shapes, lifecycle and relevant failure handling. Run it at an appropriate gate based on cost and risk; expensive whole-system suites need not block every intermediate commit. Preserve focused unit tests for internal business rules rather than shifting every check to E2E.',
    exceptions:
        'A single-process monolith with no meaningful composition risk, statically guaranteed wiring, a framework-verified deployment graph or an equivalent already-executed production smoke check may need no additional test. Do not demand networked integration for pure local computations.',
    supportingPublications: [
        'secure-by-design',
        'software-engineering-at-google',
        'the-clean-coder',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'software-engineering-at-google',
    'the-clean-coder',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
