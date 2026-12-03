import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-001.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'fragmented-mandatory-context',
    name: 'Fragmented Mandatory Context',
    summary:
        'Agents must independently discover, select and assemble required context across numerous related files, creating avoidable overhead and omission risk.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-context', 'agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Information that must be considered together for a task is distributed across files in a way that requires the agent to repeatedly make discretionary discovery, selection and retrieval decisions instead of receiving a reliably assembled, task-scoped context.',
    consequences:
        '- Repeated file-selection decisions, retrieval calls and processing consume reasoning effort, time and context budget.\n- The agent may omit applicable constraints, dependencies or instructions, even when all source documents are accessible.\n- Context completeness can vary between executions of the same task.',
    detection:
        "Trace context acquisition for a representative task from the agent entrypoint. Identify information required together, the number of discretionary retrieval decisions and tool calls, and whether completeness depends on the agent following every relevant reference. Inspect whether required context has a reliable composition mechanism and clear precedence. Where useful, compare retrieval overhead and completeness across representative executions. Treat demonstrated structural exposure to omission as a risk signal without requiring an observed omission or claiming a measured failure probability.\n\nDistinction: SK-014 concerns discoverability of the agent entrypoint and available guidance; CX-002 concerns loading excessive irrelevant context. This pattern can occur even with excellent discoverability and individually relevant documents.\n\n**Concrete evidence example:** An agent's documented lesson-authoring task requires both the course's pedagogy contract and the lesson-specific rules, but the only advertised entrypoint loads one and leaves the other behind an unrelated optional link. Show which mandatory requirement is absent from the assembled context, how a normal fresh-task invocation would miss it, and why the missing reference could alter an action. A directory containing many small documents is not, by itself, a defect; when an index or loader deterministically assembles all applicable rules, there is no finding. Report the absent context dependency, not a speculative measured failure probability.",
    remediation:
        'Keep canonical source documents modular where useful, but consolidate tightly coupled required guidance into cohesive task-scoped units or assemble it deterministically through an appropriate loader, index, bundle or script. Make required context and precedence explicit. Preserve progressive disclosure for optional and genuinely conditional references rather than loading the entire repository indiscriminately.',
    exceptions:
        'Separate files are appropriate when their contents have independent applicability, are needed only conditionally, or can be retrieved reliably with low overhead. A small number of clear references or a deterministic retrieval mechanism may make fragmentation harmless. File count alone does not establish a defect, and consolidation must not introduce irrelevant context or duplicated sources of truth.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
