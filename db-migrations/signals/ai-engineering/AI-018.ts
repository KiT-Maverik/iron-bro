import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-tool-executor-has-no-explicit-dependency-contract',
    name: 'Agent Tool Executor Has No Explicit Dependency Contract',
    summary:
        'The tool-call scheduler relies on returned list order or concurrent execution despite known data/state dependencies between tool operations.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['agent-workflows', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Application orchestration does not represent dependencies between tool calls when the task requires one operation's result or commit before another. The executor treats the model's list order as a dependency protocol or launches every tool call in parallel; the provider may return independent calls in arbitrary order. The **defect candidate is the scheduling contract in application code**, not a single tool returning a surprising result.`,
    consequences: `Dependent operations use stale or nonexistent data; parallel writes can race and produce inconsistent outcomes.`,
    detection: `- Find the tool dispatcher and parallel-call handling. Inspect the API's documented ordering guarantees and how results are correlated by call ID rather than array position. Identify real task operations whose inputs or side effects establish a prerequisite edge.
- Check whether the dispatcher stages those operations or requires separate model turns to introduce dependencies. Ensure each tool response is associated with the corresponding call ID, not inferred from array position; Mistral requires \`tool_call_id\` in tool messages. Use reordered synthetic results and delayed/failing prerequisites to exercise the code path.
- Report only if a required dependency lacks enforcement and can be executed prematurely. Parallel execution of independent tools is not evidence of a problem.`,
    remediation: `- Encode dependencies in an application-owned DAG or explicit staged dispatch; wait for prerequisite success and correlate outputs by stable tool-call IDs.
- When no explicit dependency encoding is available, require separate model turns for dependent operations or selectively disable parallel execution for that workflow. Do not impose global sequential execution on independent tools.`,
    exceptions: `- Parallel read-only calls and independent mutations are appropriate when their execution order does not affect required results.
- A framework can already guarantee dependencies, and provider-returned order can remain useful for presentation; it must not be confused with an enforced execution order. AI-009 addresses concurrent code edits; AI-010 addresses retries of committed side effects.`,
    supportingPublications: [
        'agent05-docs-resources-known-limitations-aa0bbz',
        'agent05-docs-release-notes-2024-05-23-mandatory-tool-call-id-in-function-calling-osweco',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-mistral-ai'] as const satisfies readonly SignalSetSlug[];
export default signal;
