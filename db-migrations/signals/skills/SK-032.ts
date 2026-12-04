import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-032.md; no author-set database ID. */
const signal = {
    slug: 'skills-missing-actionable-continuation-prompt',
    name: 'Missing Actionable Continuation Prompt',
    summary:
        'Multi-stage agent workflows end a turn without offering a clear, ready-to-use command for the next action in the current conversation.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'prompts'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A workflow that requires further user-triggered turns reports its current result without identifying the next actionable step or offering a concise continuation command when that would reduce interaction friction.',
    consequences:
        '- Users must reconstruct the next action, compose a prompt themselves or ask what to do next.\n- Ambiguous continuation can introduce unnecessary turns or lose the intended workflow sequence.',
    detection:
        'Inspect representative stage-completion responses and skill instructions for a clear next action and a usable continuation command when another user turn is necessary. Distinguish this same-conversation UX issue from SK-013, which concerns resumption by a new agent.\n\n**Review procedure:** Inspect a real stage-completion response against the canonical workflow state and user-interaction contract. Determine whether the next step requires a new user turn and whether the response supplies a valid, specific ready-to-use command with required context (stage, PR, agent/role). Confirm the missing instruction actually leaves the user to reconstruct the next action. Do not require a prompt when the agent can continue autonomously, when the work is finished or when a user decision rather than a command is needed.',
    remediation:
        'When a workflow has a meaningful next step requiring user initiation, identify it and provide a concise, copy-ready command consistent with the current task state. If user input or a decision is required, state that explicitly instead of implying that a generic command can resolve it.\n\nAt handoff points requiring user initiation, state what finished, what is blocked and the exact next allowed action in a short copyable command. Keep the command consistent with the current work item and authorization; request a decision explicitly when no preselected action is safe. Avoid contrived pauses merely to show a continuation button.',
    exceptions:
        'No continuation prompt is needed when the task is complete, the next action is obvious and frictionless, or the agent is already authorized and able to proceed without another user turn. Do not introduce artificial pauses or unnecessary confirmation.\n\nA finished or ongoing authorized task should not artificially stop for confirmation. A user may already have an obvious direct UI control or need to make a substantive choice first.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
