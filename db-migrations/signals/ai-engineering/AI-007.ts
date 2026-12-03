import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-tool-contract-does-not-explain-or-distinguish-its-operations',
    name: 'Agent Tool Contract Does Not Explain or Distinguish Its Operations',
    summary:
        'Tool names, parameters, behavior or return semantics are too ambiguous for reliable model selection and correct invocation.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Function tools expose overlapping-looking or opaque operations, underspecified arguments, unexplained effects or cryptic responses. The agent must infer required identifiers, pagination semantics, destructive impact or error handling from incidental examples rather than a usable tool contract.`,
    consequences: `- The model may select an unsuitable tool, fabricate argument values or misinterpret a result.
- Repeated failed calls or unnecessary exploratory requests consume time and token budget.`,
    detection: `- Review names, descriptions, input schemas, examples and error payloads of tools actually offered to the agent.
- Use representative tasks to inspect wrong-tool selection, invalid parameters and downstream response handling; compare similar tool candidates and document specific ambiguity.
- Confirm meaningful invocation mistakes or unclear semantics, not simply short descriptions or a preferred naming convention.

Check provider-specific tool-selection semantics and document any guarantees the orchestration depends on; a requirement to invoke some tool is not necessarily a guarantee of selecting one particular tool.

For agentic retrieval tools, compare whether descriptions lead the model to pick the right index or query function on representative questions; investigate misuse before changing tool descriptions. Microsoft identifies wrong-tool selection as a separately measurable evaluation dimension.`,
    remediation: `- Give distinct operations semantically precise names and explain when to use each, argument units, required identifiers, side effects and constraints.
- Use tight schemas, actionable errors and task-relevant return fields; preserve identifiers needed for subsequent calls.
- Evaluate competing descriptions and response formats on representative agent tasks instead of imposing one universal schema style.`,
    exceptions: `- Conventional APIs with self-explanatory schemas may need little prose, especially when the agent has reliable examples.
- Rich responses or low-level IDs can be necessary for chaining, debugging and specialized tasks.`,
    supportingPublications: [
        'agent05-www-research-writing-tools-for-agents-1v0gq58',
        'agent05-docs-resources-known-limitations-aa0bbz',
        'agent05-learn-rag-rag-agentic-1jev196',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-anthropic',
    'company-mistral-ai',
    'company-microsoft',
] as const satisfies readonly SignalSetSlug[];
export default signal;
