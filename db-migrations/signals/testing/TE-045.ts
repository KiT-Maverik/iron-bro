import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-045.md; source ID TE-045. */
const signal = {
    slug: 'critical-behavior-neglected-in-test-selection',
    name: 'Critical Behavior Neglected in Test Selection',
    summary:
        'A test suite incurs demonstrable cost maintaining low-value checks while consequential behaviors lack proportionate regression protection.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A repository incurs demonstrable maintenance, execution or feedback cost from extensive checks of mechanically simple getters, setters, pass-through methods or other low-risk boilerplate, while identifiable domain decisions, important algorithms or high-impact workflows receive little effective regression protection. The concern is **costly misallocation of test effort with a consequential assurance gap**, not merely an uncovered behavior, a prescribed test count, a coverage percentage or a required unit-to-integration ratio.',
    consequences:
        '- Changes to critical rules or complex calculations can regress despite a sizable passing test suite.\n- Trivial checks impose ongoing execution and maintenance costs without proportionate risk reduction.\n- Developers and agents may infer assurance from the volume of passing tests while lacking evidence for high-impact outcomes.',
    detection:
        "1. Identify consequential rules from production code, supported requirements, domain invariants, important transformations and plausible high-impact failure paths. A critical path must be demonstrable, not assumed from its file name.\n2. Map those rules to the test scenarios that assert their **observable outcomes**. Include focused unit, integration, contract or end-to-end coverage as appropriate; a scenario does not need to share the production function's name.\n3. Demonstrate **both** an important behavior that a realistic faulty implementation could violate without an existing test failing **and** a substantial, avoidable burden from low-risk tests (for example, disproportionately slow feedback, recurring fixture maintenance or brittle boilerplate assertions). Inspect actual runtime, maintenance changes or review work; test-count differences alone are insufficient.\n4. Report this signal only if addressing the low-value test burden and reallocating effort would improve assurance or feedback beyond simply adding the missing high-risk check. Otherwise use the narrower missing-regression signal. Avoid raw test-count thresholds, blanket criticism of simple tests or assumptions that every uncovered line must be tested.\n\n**Catalog boundary:** CC-023 already covers a **high-risk behavior without effective regression protection**, regardless of how other tests are allocated; use CC-023 alone when that is the only demonstrated defect. This signal additionally requires an **independent, consequential cost from disproportionate low-value tests** that justifies changing test selection or maintenance, not just adding one missing test. TE-015 covers misleading quality claims from coverage or ineffective assertions; TE-017 focuses on missing negative/boundary cases for a behavior otherwise under test. If the evidence supports only one underlying assurance gap, issue one finding rather than reporting these together.\n\n**Risk-based coverage allocation (Khorikov, Chs. 7, 10):** Identify code with both important decisions and many external collaborators: such 'overcomplicated' code often warrants separating valuable domain rules from infrastructure orchestration so that focused tests can protect the decisions. Treat database writes as high-risk when partial failure can damage durable state; this does not mean reads are automatically low-risk. Authorization, financial reporting, privacy-sensitive retrieval or complex read queries can be consequential and deserve their own contract or integration checks. Rank by actual impact and detectability, not by whether a method is called a read, controller, utility or repository.",
    remediation:
        '- Prioritize tests around significant domain outcomes and high-risk algorithms or integration contracts, adding examples that would detect plausible regressions.\n- Use the smallest reliable test level consistent with the contract. Validate side effects and state changes when they are part of the outcome.\n- Measure and reduce avoidable feedback or maintenance cost from redundant low-value checks (for example, consolidating repetitive cases or replacing brittle per-helper tests with cohesive contract tests), but only after verifying that their existing protection is preserved. Retain simple tests that protect a real compatibility, generated-code, serialization or regression guarantee.\n- Revisit coverage reports as a discovery aid, not a pass criterion. Where useful, check that a deliberately incorrect outcome causes a relevant test failure.',
    exceptions:
        'Simple code may have high consequence at a trust boundary, serialization edge, compliance boundary or public compatibility surface, and can warrant dedicated tests. A mostly CRUD application with little domain calculation may rightly obtain its strongest assurance from persistence and integration tests rather than numerous pure unit tests. Early prototypes and low-risk components can require proportionately less automated coverage. The author does not prescribe a universal ratio or percentage: judge the actual risk and available verification.',
    supportingPublications: ['unit-testing-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'unit-testing-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
