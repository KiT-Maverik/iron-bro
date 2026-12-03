import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-007.md; original ID TE-007. */
const signal = {
    slug: 'missing-test-coverage-instrumentation',
    name: 'Missing Test Coverage Instrumentation',
    summary:
        'The repository lacks objective coverage instrumentation and actionable reports needed to identify gaps in agent-authored tests.',
    source: 'human',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The repository lacks configured code coverage tooling, meaningful coverage metrics or accessible reports for the relevant code, despite a testing workflow that would benefit from objective feedback. Agents consequently have no reliable instrumentation-based way to assess execution coverage or identify unexercised code paths.',
    consequences:
        '- Passing tests and agent completion claims can conceal substantial untested areas.\n- Agents rely on their initial reasoning rather than objective evidence to discover coverage gaps.',
    detection:
        'Chapter 32 recommends knowing line and branch coverage to identify unexercised areas, but explicitly warns against treating coverage numbers as a punitive management metric or build-failure threshold. When this signal applies, the concrete problem is **absence of usable instrumentation or reports** for relevant code that developers need to investigate; a repository not enforcing 100% coverage is not itself an instrumentation failure. Treat low percentages, surviving mutants and removed assertions as separate issues with different evidence.\nInspect whether coverage instrumentation is installed, configured and runnable for the intended test scope. Verify that reports expose relevant uncovered code and, where appropriate, line, statement, function or branch coverage. Check meaningful source inclusion and exclusions; a report that silently omits relevant untested files can be misleading. Chapter 16 starts from 91 of 185 executable statements covered in SerialDate (p. 268) and later reports 45 of 53 in the reduced DayDate implementation (p. 284). Inspect absolute covered/uncovered statements, denominator changes, excluded files and actual untested behaviors; percentages before/after code deletion are not directly comparable without context. Investigate coverage patterns, especially whether the paths actually exercised by passing tests are informative for a current failure; coverage helps diagnose gaps but does not establish correctness.\n\n**Coverage interpretation (Khorikov, Ch. 1):** Line coverage can change after a semantics-preserving refactor, and even branch coverage does not establish that assertions checked all consequential outputs or hidden external-library paths. Inspect a coverage report as evidence of *executed* source, then separately verify which outcomes and risks the tests actually constrain. Low coverage in important logic may justify further investigation; high coverage is not a positive certification. The absence of a particular percentage target is not itself a tooling defect.',
    remediation:
        'Configure appropriate coverage instrumentation and accessible commands and reports for relevant test scopes. Establish meaningful metrics and any justified project-specific targets. Make uncovered paths actionable for the agent and integrate their analysis into the test-authoring workflow. Prioritize reachable behavior with meaningful correctness risk rather than demanding tests for every trivial line; after a refactor, explain whether a percentage change arose from different source size or genuinely altered behavioral protection.\n\nDistinction: TE-008 concerns whether the agent actually uses execution and coverage feedback during test generation; this pattern concerns whether the repository provides the infrastructure needed to obtain that feedback.',
    exceptions:
        'Coverage measures execution, not assertion quality, semantic completeness or proof of correctness. Do not mandate arbitrary percentages or pursue 100% mechanically. Instrumentation may be disproportionate or unsuitable for some scopes; alternative objective verification approaches may be justified.\n\nMartin argues for approaching complete test coverage, but his aspirational 100% language (Chapter 1, p. 13) is **not** an Iron Bro threshold. This signal requires practical need for instrumentation and demonstrably missing objective feedback; a lower measured percentage by itself neither establishes nor refutes test quality.',
    supportingPublications: [
        'code-complete-2e',
        'unit-testing-principles-practices-patterns',
        'clean-code-1e',
        'clean-code-2e',
        'the-clean-coder',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'unit-testing-principles-practices-patterns',
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
] as const satisfies readonly SignalSetSlug[];
export default signal;
