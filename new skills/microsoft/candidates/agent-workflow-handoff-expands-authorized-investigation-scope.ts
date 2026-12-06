import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "agent-workflow-handoff-expands-authorized-investigation-scope",
    name: "Agent Workflow Handoff Expands Authorized Investigation Scope",
    summary: "An agent handoff resumes an investigation with broader data access, time window or mutation privileges than the user approved for the original task.",
    source: "ai",
    category: "SEC",
    areas: ["agent-workflows","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A multi-agent operations workflow may carry resource identifiers and findings into a new specialist agent but omit the original authorization scope, denied actions, time bounds and consumed query budgets. The next agent treats a handoff as fresh permission and scans more subscriptions, downloads raw sensitive telemetry or performs writes that the earlier task never authorized.",
    consequences: "The workflow can cross resource or privacy boundaries, leak diagnostic content and perform unintended infrastructure changes despite each individual tool call seeming locally reasonable. Query costs can also exceed a user's approved budget.",
    detection: "Trace handoff payloads and destination-agent prompts, including approved resource scope, read/write permissions, declined actions, expiry and remaining call/row budgets. Test a case with a denied subtask and a narrow resource/time scope, then inspect the destination's tool calls for unauthorized widening and budget reset.",
    remediation: "Carry a structured, immutable scope/permission envelope through every handoff; intersect downstream tool permissions with the remaining authorized scope and preserve explicit denials. Require renewed user authorization for new resources, destructive actions and sensitive data; verify in cross-agent integration tests and audit logs.",
    exceptions: "A user may explicitly approve a broader scope at a later step; record the new grant and its provenance. A purely advisory handoff that makes no further data calls or changes may not need an executable access-control envelope.",
    supportingPublications: ["microsoft-skill-observability-health"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/plugins/azure-observability/skills/assess-observability-health/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
