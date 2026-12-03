import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-008.md; original ID TE-008. */
const signal = {
    slug: 'open-loop-test-generation',
    name: 'Open-Loop Test Generation',
    summary:
        'Agent test-authoring workflows stop at producing tests instead of using execution results and available coverage feedback to identify and address meaningful gaps.',
    source: 'human',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Skills or test-authoring workflows treat writing test files as completion without requiring actual execution, evaluation of assertions, and analysis of relevant coverage feedback where available and appropriate.',
    consequences:
        '- Generated tests may fail, exercise irrelevant behavior, miss important paths or assert the wrong things.\n- Agents can report completion without identifying residual gaps or providing evidence of the achieved regression protection.',
    detection:
        "Inspect repository skills and test-authoring instructions for explicit execution, coverage analysis and refinement steps. Compare actual agent completion reports with observed test results, coverage reports and evidence that meaningful gaps were considered. In Chapter 16 the author checks which methods are unexercised, adds meaningful date-boundary cases, fixes failing behavior, and only then proceeds to structural cleanup. The signal applies when a test-authoring workflow omits that evidence-driven iteration despite a concrete risk. Distinguish missing instrumentation (TE-007) from failure to use available feedback.\n\n**Code-evidence and completion gate:** Identify the actual checked-in test-authoring skill, required PR checklist, scripted agent workflow or task-completion gate. Trace a representative test-writing change from generated files to the claimed 'complete/verified' result, and verify whether an available relevant test command ran, whether its failure propagated, and whether significant test design or available coverage evidence was inspected. A missing mention of coverage in one prompt is **not** a finding if CI or an equivalent enforced stage runs the tests, supplies sufficient failure feedback, and the task does not claim coverage completeness. For a confirmed workflow gap, show a repeatable path that marks tests finished before independent execution or validation; do not infer a general process flaw from one incomplete draft or unavailable coverage tool. TE-007 covers absent coverage instrumentation, while CA-001 covers test expectations based on incorrect behavior.",
    remediation:
        'Use a closed feedback loop: author tests, run them, inspect execution results and meaningful assertions, analyze relevant coverage reports and uncovered paths, refine tests where justified, and rerun the affected checks. Where a behavioral defect is discovered before refactoring, separate the verified functional fix from subsequent structure-only changes; retain observable regression evidence for both. Report the verified result, achieved coverage metrics where applicable, and material remaining gaps or limitations. Define a proportionate stopping criterion rather than an unbounded optimization loop.',
    exceptions:
        'A deliberately unexecuted, clearly labeled draft test proposal is not a claim of validated regression protection. Once tests are presented as implemented or verified, relevant execution and meaningful assertions are required. Coverage feedback does not replace semantic test design, and not every uncovered line warrants a new test. Explicitly disclose unavailable or inapplicable coverage instrumentation rather than presenting unmeasured completeness as established.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e', 'ub-mode-guide-rev-3da62bf'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
