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
    agentEnvironments: ["github-copilot"],
    problem: "Conversation history, tool outputs and repeated investigation steps all occupy a finite model context. In an SDK integration with persistent or infinite sessions, assuming the client can remember unlimited prior tool data without compaction or durable checkpoints creates a predictable context-boundary failure. Not every short session needs compaction.",
    consequences: "The agent may lose critical constraints after truncation, fail to reference early evidence, stop with context errors or restart expensive work. If the system silently compresses the history, omission of a key approval or invariant can also produce unsafe continuation.",
    detection: "Examine SDK session options, compaction thresholds, persisted state and resumptions. Reproduce a representative long task or synthetic tool-result sequence approaching the model context budget. Check whether important user constraints, resource identifiers, completed steps and pending approvals survive compaction and restart.",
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
