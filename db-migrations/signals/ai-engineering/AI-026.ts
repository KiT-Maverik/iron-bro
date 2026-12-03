import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-evaluation-exposes-its-ground-truth-oracle-to-the-agent',
    name: 'Agent Evaluation Exposes Its Ground-Truth Oracle to the Agent',
    summary:
        'An evaluation runner makes hidden expected answers, scoring rules or privileged benchmark artifacts accessible to the agent being assessed.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The agent-under-test runs with filesystem, environment or tool privileges that let it read expected-answer fixtures, reference artifacts, private grader logic or other protected evaluation state. A code generator can optimize for the exposed oracle instead of performing the user task. This is an evaluation-harness trust-boundary design, not proof that an agent intentionally cheated on one run.`,
    consequences: `- Tests or benchmarks can report apparent success without demonstrating correct independent execution.
- Automatic optimizers can learn to exploit grading artifacts, masking regressions and rewarding invalid solutions.`,
    detection: `- Inspect evaluation runner/container setup, mounted directories, environment variables, CLI tools, grading endpoints and fixture distribution. Verify which artifacts are visible to the agent and which must remain available only to the evaluator.
- Trace permissions from agent process to reference-answer files or grader sources; use a benign synthetic oracle marker to test a suspected reachable path. Check whether the agent can use that access to pass evaluation without satisfying the actual task.
- Do not flag a public practice test with intentionally visible solutions or require isolation of material the agent legitimately needs. Exposure must undermine a claimed independent evaluation.`,
    remediation: `- Separate task-visible inputs from evaluator-only ground truth using distinct mounts, principals, filesystems or services; avoid passing answer keys as environment variables or accessible tool resources.
- Evaluate results out of band against held-out checks and verify actual task outcomes. For automated prompt/agent optimizers, keep the scorer behind a narrow controlled feedback interface and vary cases to reduce reward hacking.`,
    exceptions: `- For explicitly open-book exercises, the agent may appropriately have the reference answer if the measured capability is something else.
- The evaluator may need full visibility into the agent execution; the separation requirement applies to the reverse direction. TE-020 concerns tests contaminating each other via shared state; AI-006 concerns incomplete trajectory/outcome checks, not leakage of scoring artifacts.`,
    supportingPublications: [
        'agent05-cloud-developers-practitioners-evaluate-agent-skills-before-they-bloat-your-context-window-1jooph',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
