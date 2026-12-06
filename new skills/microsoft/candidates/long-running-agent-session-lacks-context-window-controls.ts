import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "long-running-agent-session-lacks-context-window-controls",
    name: "Long-Running Agent Session Lacks Context-Window Controls",
    summary: "An agent is expected to conduct extended multi-turn work while its session has no tested compaction, checkpoint or continuation strategy.",
    source: "ai",
    category: "AIE",
    areas: ["model-integration","agent-workflows"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Conversation history, tool results and repeated investigative steps occupy finite model context. Persistent or long-running agent systems that rely on unlimited past conversational data without a tested compaction, checkpoint or continuation mechanism can reach a context boundary or lose needed state. The risk is about the application's actual workload and preservation of task invariants, not whether a specific SDK option was enabled.",
    consequences: "The agent may lose critical constraints after truncation, fail to reference early evidence, stop with context errors or restart expensive work. If the system silently compresses the history, omission of a key approval or invariant can also produce unsafe continuation.",
    detection: "Inspect session retention, compaction and persistence behavior in the host SDK, the size of tool results, durable task state and resume code. For a representative task with enough steps to approach the supported context window, record whether important constraints, resource IDs, completed work and outstanding approvals survive compaction or a process restart. Reproduce loss or failure before reporting; absence of one named SDK feature is not by itself proof.",
    remediation: "Use bounded tool responses, deliberate automatic compaction where supported and a durable structured checkpoint of task state, decisions and outstanding permissions. Test resume after compaction and token-budget exhaustion; preserve exact external IDs outside prose summaries and revalidate sensitive approvals when resuming.",
    exceptions: "Short requests whose maximum context consumption is explicitly bounded may not require a checkpoint. Models with large windows still have finite limits; the severity depends on realistic workload length and output size.",
    supportingPublications: ["microsoft-skill-copilot-sdk"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/copilot-sdk/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
