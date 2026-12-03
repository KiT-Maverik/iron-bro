import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-evaluation-verifies-answers-but-not-actions-or-outcomes',
    name: 'Agent Evaluation Verifies Answers but Not Actions or Outcomes',
    summary:
        'Tests judge only the final agent message while relevant tool trajectories, policy decisions and external state changes remain unchecked.',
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
    problem: `An agent that can call tools, transfer tasks or change state is assessed solely by answer text or an LLM's opinion of the response. The suite cannot detect an incorrect tool selection, unauthorized action, failed write or false claim that a task succeeded.`,
    consequences: `- An apparently correct final answer can hide wrong or missing side effects.
- Prompt, model and tool changes can regress operational behavior without a failing test.`,
    detection: `- Examine representative agent evaluation cases and graders. Map important user outcomes to trace assertions, tool argument checks and independently observable resulting state.
- Inject wrong-tool, denied-approval, retry and 'said done but did not do it' cases. Confirm the suite detects material mistakes while accepting alternative valid tool paths.
- Distinguish scenarios where final-answer grading is genuinely sufficient from effectful workflows needing outcome checks.

For RAG agents, test both search behavior and end-to-end outcome: tool selection accuracy, query efficiency, retrieval precision/recall on a labeled set, supported claims and any resulting actions. A good final answer alone does not establish correct retrieval or safe tool use; avoid requiring a single exact valid tool sequence.

- Databricks demonstrates evaluation datasets, judges and trace-linked scoring; Google documents dataset-driven regression evaluation. Verify that the suite captures task-specific outcome and trajectory criteria across representative cases, not just a few cherry-picked successful answers.

**OWASP-specific code check:** For RAG and tool-using agents, include synthetic negative evaluation cases for poisoned sources, revoked permissions, malformed tool arguments, unsupported citations and failed side effects. A single adversarial example is evidence of a scenario; the signal concerns absent meaningful outcome checks in the evaluation suite.`,
    remediation: `- Add targeted trajectory assertions and environment-state verification for high-impact workflows; prefer deterministic checks where possible.
- Retain rubric or model graders for subjective quality, calibrate them with human judgment when relevant and run multiple trials where stochastic variation matters.
- Use real failure cases as regression evaluations without overfitting to one exact chain of tool calls.`,
    exceptions: `- A purely informational, stateless assistant may be adequately evaluated by output quality and factual accuracy.
- An end-to-end outcome verifier can make strict trajectory matching unnecessary; forcing one valid tool path is often counterproductive.`,
    supportingPublications: [
        'agent05-developers-guides-agent-evals-18pyuyd',
        'agent05-www-research-demystifying-evals-for-ai-agents-1xl2jij',
        'agent05-cloud-ai-machine-learning-a-devs-guide-to-production-ready-ai-agents-1ls3xin',
        'agent05-developers-blog-eval-skills-11y6xxh',
        'agent05-developers-guides-evaluation-best-practices-l4vrq',
        'agent05-learn-rag-rag-agentic-1jev196',
        'agent05-learn-rag-rag-information-retrieval-1anoajo',
        'agent05-docs-eval-monitor-evaluate-app-1stuh72',
        'agent05-cloud-developers-practitioners-from-vibe-checks-to-continuous-evaluation-engineering-reliable-ai-agents-v6qgjp',
        'source-owasp-aisvs-1-0',
        'source-owasp-rag-security-cheat-sheet',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-openai',
    'company-anthropic',
    'company-google',
    'company-microsoft',
    'company-databricks',
    'source-owasp-aisvs-1-0',
    'source-owasp-rag-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
