import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-008.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'agent-repository-search-lacks-task-scoped-evidence-boundaries',
    name: 'Agent Repository Search Lacks Task-Scoped Evidence Boundaries',
    summary:
        'A reusable agent search workflow repeatedly expands beyond task-relevant source paths without an evidence question or an effective stopping rule.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A repository-visible agent instruction, code-review orchestrator or search-tool policy does not connect discovery to the task's changed files, contracts and known dependencies. Its default strategy repeatedly expands into unrelated repository paths or requests unbounded search results even after the needed evidence is available, with no documented question, stop rule or way to narrow the search. The recurring design defect is the **lack of a task-scoped evidence and retrieval policy in the agent workflow**. A single model session issuing a broad search is a behavioral observation, not proof that the repository or agent tool contract is defective.",
    consequences:
        '- Tool usage and context overhead increase while useful findings or task progress can decrease.\n- Unrelated examples may influence the proposed change, increasing the risk of editing outside the authorized scope.',
    detection:
        '1. **Locate a durable mechanism.** Inspect checked-in review prompts, agent instructions, search-tool wrappers, default path filters, result limits, and code that decides when or how to widen the search. A tool accepting a broad query is not, by itself, a faulty default.\n2. Choose a repeatable task with an identifiable initial scope (changed files, trace, dependency closure or explicitly unknown target). Trace what evidence the agent needs and what the configured workflow actually requests or encourages. Confirm that a more focused search could answer the same question without omitting relevant dependency/consumer paths.\n3. Compare at least one representative execution trace or controlled task replay against that mechanism. Identify **repeated, materially irrelevant retrieval** attributable to its defaults or guidance, and the corresponding cost, context displacement or missed task evidence. An anecdotal long trace, provider benchmark or second broad search alone is insufficient evidence of a local code defect.\n4. Check deliberate repository-wide review objectives, cross-cutting security risks, unknown file locations, partial index coverage and other reasons to expand scope. A comprehensive search can be necessary; the issue is unjustified expansion without a concrete evidence question or bounded result handling.\n5. If only tool traces are available and the responsible workflow/configuration cannot be inspected, classify this as an **agent-run observation / unverified hypothesis**, not a confirmed Iron Bro signal. Distinguish MC-002 (irrelevant tool definitions exposed) and SEG-009 (a search index silently omits required results).',
    remediation:
        'Tie default discovery to changed files, failing paths, task requirements and their dependency/consumer closure. Give the search tool or agent instructions narrow path/identifier queries, bounded results and a clear rule for expanding only to answer a stated unresolved question. Provide an exhaustive search mode when the task actually needs it. Compare representative tasks for useful findings, completeness, latency and tool/result volume; preserve genuinely necessary cross-repository exploration. Prefer a small update to existing search instructions or selectors over a new orchestration framework.',
    exceptions:
        "Full-repository audits, ownership discovery, public-API impact checks, security reviews and tasks whose target is unknown legitimately require broad exploration. A single wide search may be cheaper and more complete than many narrow searches. Do not impose an arbitrary maximum number of directories, calls or tokens, and do not infer poor search-policy design solely from one agent's discretionary behavior.",
    supportingPublications: ['github-copilot-review-tools-workflow'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-github'] as const satisfies readonly SignalSetSlug[];
export default signal;
