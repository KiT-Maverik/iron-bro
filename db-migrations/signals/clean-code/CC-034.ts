import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-034.md; database identity is allocated on import. */
const signal = {
    slug: 'tests-require-manual-interpretation-to-determine-success',
    name: 'Tests Require Manual Interpretation to Determine Success',
    summary:
        'Automated test execution produces evidence but not a reliable pass/fail verdict for the behavior it claims to verify.',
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
        "A test or validation step performs an operation and leaves a human or AI agent to inspect a log, screenshot, console output, diff or generated file and decide whether the result is acceptable. The project's normal test command can finish successfully even when the relevant behavior is incorrect, because no executable assertion translates the expected contract into a pass/fail outcome. This is **non-self-validating testing**, not a prohibition on diagnostics, snapshots or human exploratory review.",
    consequences:
        '- A green test run may mean only that code executed without crashing, not that the intended output was correct.\n- Every run requires subjective interpretation and can miss subtle regressions.\n- CI and coding agents cannot reliably use the test as an automated gate, even though a repeatable expected result is available.',
    detection:
        "Chapter 30 explicitly distinguishes a runnable suite of empirical experiments from Dijkstra-style **mathematical proof**. For an objective test claim, identify how the test reports a repeatable pass/fail verdict for an agreed contract. Passing tests supply _bounded evidence_, not absolute proof of all possible behavior; a deterministic guarantee may alternatively come from formal verification or strong types. Report only when an automated-check claim still requires an untracked manual judgment.\n\nThe second edition explicitly contrasts **self-validating pass/fail tests** with scripts that emit logs or files for a human to compare. Find a real deterministic contract for the claimed test and determine whether a plausible wrong output would still leave the test green. Subjective visual quality and genuinely exploratory evaluations need a separately identified human acceptance process, not invented automatic truth.\nRead the test's stated guarantee, invoke it when possible and examine how the process reports success and failure. Find manual instructions such as 'inspect the log', 'check the screen' or 'compare generated JSON' with no assertion or machine-checkable comparator. Introduce a plausible incorrect result and determine whether the test would still exit successfully. **Confirm** the contract has a practical, deterministic verdict that is not encoded. Distinguish from **CC-023** (important behavior has no adequate regression test), **TE-015** (assertions inflate metrics without meaningful protection) and **TE-008** (agents omit execution and feedback); one under-asserted test should yield one principal finding.\n\nIn Appendix A (p. 198), Martin distinguishes a clear pass/fail indicator from a workflow that requires reading a long report or comparing output files to determine success. This is separate from useful verbose diagnostics _after_ a genuine failure. Chapter 7 supports executable assertions of agreed acceptance behavior. **TE-023** instead concerns costly repeated _manual execution_; CC-034 concerns an automated run whose result still requires human interpretation.",
    remediation:
        'Express the stable observable requirement with appropriate assertions, schema/structural checks, property checks, golden fixtures with reviewed updates or machine-comparable tolerances. Make failures actionable by showing expected versus actual values or a focused diff. Use explicit pass/fail exit status in CLI and CI workflows. Keep logs and snapshots as supporting evidence rather than as the only oracle, and verify that deliberately incorrect output actually fails the check.',
    exceptions:
        'Visual exploratory testing, human approval of subjective UI qualities, staged migration assessments and experiments without a stable oracle may legitimately require human judgment. Do not fabricate brittle exact-output expectations for nondeterministic or creative results; state clearly that such a check is manual and does not count as automated regression protection.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e', 'the-clean-coder'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
] as const satisfies readonly SignalSetSlug[];
export default signal;
