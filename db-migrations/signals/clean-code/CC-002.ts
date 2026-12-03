import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-002.md; database identity is allocated on import. */
const signal = {
    slug: 'fragmented-test-execution',
    name: 'Fragmented Test Execution',
    summary: 'The complete supported test suite cannot be invoked through an obvious, reproducible entry point.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Tests exist, but running the **intended complete suite** requires manually invoking several runners, navigating directories, or reconstructing a list of test files. Some test families are routinely missed because nobody owns a reliable top-level command. This is different from a slow full suite or an absence of focused test tiers.',
    consequences:
        '- Agent and local validation results can be incomplete while appearing successful.\n- CI and developer machines exercise inconsistent test sets.\n- Introducing a new package or test type requires undocumented changes to human runbooks.',
    detection:
        "Inspect package scripts, test-runner configuration, workspace discovery and CI jobs. Determine whether a maintained, discoverable command invokes all tests required by the repository's stated full-test contract. Test whether new tests in a representative package are discovered automatically. **Confirm** omissions or manual coordination; the fact that CI is implemented as multiple jobs is not a problem if a canonical aggregate command/workflow exists. Distinguish from **TE-004** (no useful focused subsets), **TE-005** (discovery omissions) and **TE-009** (no targeted local checks); report a second finding only for a separate actionable defect.",
    remediation:
        'Provide a canonical full-test entry point that delegates to existing runners/workspace orchestration. Keep suite selection declarative and discoverable, document environment prerequisites and the distinction between local and CI/full validation. Add a smoke check ensuring newly introduced test packages participate when required.',
    exceptions:
        'Tests that require external services, hardware, credentials or lengthy end-to-end environments may have separate explicitly named suites. A top-level CI workflow may be the canonical full gate when a single local shell command is impractical; do not mandate artificially unified infrastructure.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
