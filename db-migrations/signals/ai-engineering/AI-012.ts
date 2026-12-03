import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-behavior-configuration-bypasses-versioned-release-controls',
    name: 'Agent Behavior Configuration Bypasses Versioned Release Controls',
    summary:
        'The deployed model, prompt or tool-policy configuration can change without a reconstructible version, regression check or recovery route.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['agent-workflows', 'model-integration'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Agent behavior depends on mutable prompts, model aliases, tool registries or policy settings that production can read outside the repository's normal release controls, but the application has no reliable record of the effective configuration per deployed run or a tested way to assess and revert consequential changes. A model update producing a worse answer is a symptom; the signal is an **uncontrolled behavior-configuration boundary**.`,
    consequences: `Unexplained behavioral regressions, inconsistent incident reproduction and inability to restore known-good behavior.`,
    detection: `- Inspect deployment manifests, config loaders, prompt registries, model aliases and release/evaluation workflows represented in code. Identify how a run resolves effective model/prompt/tool-policy versions and what happens when a remote mutable setting changes.
- Determine whether consequential config changes are evaluated or staged and whether a compatible prior version can be restored or a safe fallback selected. Confirm the change path is reachable and material to the application.
- If required deployment dashboard settings are invisible to the review, mark the risk unverified and request targeted evidence; do not infer a defect from the presence of a floating alias alone.

- A model or reranker upgrade can alter the meaning of downstream scoring or decision thresholds. Check whether the deployment gate re-evaluates model-specific thresholds and meaningful regression cases, rather than assuming compatibility from unchanged API shapes.

**OWASP-specific code check:** AISVS C3 covers model inventory, security evaluation on consequential changes and controlled rollback. Verify the code/deployment registry retains effective model, prompt and policy revisions; avoid translating advanced requirements such as hardware artifact signing into universal rules for managed-model prototypes.`,
    remediation: `- Capture immutable or identifiable effective behavior revisions in releases and run metadata; route consequential config changes through proportionate regression evaluation and promotion controls.
- Maintain an operational rollback or safe-fallback procedure, with compatibility checks for model/tool-schema changes.`,
    exceptions: `- Low-impact prototypes and intentionally adaptive experiments can tolerate mutable settings with explicit monitoring and recovery.
- Managed upgrades can be suitable when contractual compatibility, evaluation and incident recovery exist. AI-006 concerns _what_ evals verify, not the release boundary.`,
    supportingPublications: [
        'agent05-docs-agentic-ai-lens-agentops02-bp03-html-b1kkb9',
        'agent05-docs-agentic-ai-lens-agentops02-html-2noh3p',
        'agent05-docs-models-migrate-pjob9j',
        'agent05-cloud-developers-practitioners-from-vibe-checks-to-continuous-evaluation-engineering-reliable-ai-agents-v6qgjp',
        'agent05-docs-changelog-rerank-v5-1v5zr8i',
        'source-owasp-aisvs-1-0',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'company-google',
    'company-cohere',
    'source-owasp-aisvs-1-0',
] as const satisfies readonly SignalSetSlug[];
export default signal;
