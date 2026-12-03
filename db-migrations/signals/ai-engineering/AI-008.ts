import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-conversation-has-competing-history-owners',
    name: 'Agent Conversation Has Competing History Owners',
    summary:
        'The request builder combines stateful provider sessions with manual history replay without a defined ownership and deduplication contract.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-context', 'agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The conversation adapter simultaneously uses provider-maintained sessions, \`previous_response_id\`-style chaining and/or manual history accumulation, while lacking a contract for which layer owns prior messages and pending tool results. A continuation call can implicitly reintroduce the same content or resume a different run state. The suspect engineering decision is **multiple uncontrolled sources of conversation truth**, not a model repeating itself in one response.`,
    consequences: `- Context grows unexpectedly, costs increase and the model may treat prior content as repeated instructions.
- Approval pauses and pending tool work can be lost, repeated or resumed against inconsistent state.`,
    detection: `- Inspect request builders, conversation/session ID propagation and persisted history. Trace how a second turn and interrupted tool call are constructed; identify which component owns each previous message and approval state.
- Check for concatenating locally retained messages into a server session that already contains them or restarting an approval-pending action as a new turn. Verify whether reconciliation/deduplication and ownership are explicitly implemented.
- Use synthetic two-turn and resume tests to confirm the code path; repeated text in model output alone does not prove this structural defect.

- Provider-backed check: a harness may persist the conversation outside the process running the model loop. Trace whether the request builder replays messages already restored by a persistent harness, rather than inferring ownership from which container executes the model.`,
    remediation: `- Use one authoritative continuation strategy per conversation, or implement an explicit reconciliation contract for multiple state sources.
- Preserve and resume pending tool/approval state using the selected runner's supported continuation mechanism, with tests for retries, replay and migration.`,
    exceptions: `- Stateless full-history replay is valid, as are stateful sessions and provider chaining when each is consistently owned.
- Combining histories may be needed for migration or failover if explicitly deduplicated. This is not the general context-size issue in CX-002.`,
    supportingPublications: [
        'agent05-developers-agents-running-agents-ud1ich',
        'agent05-developers-concepts-harness-1v23t5n',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-openai', 'company-cloudflare'] as const satisfies readonly SignalSetSlug[];
export default signal;
