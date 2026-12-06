import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "hidden-mandatory-agent-instructions",
    name: "Hidden Mandatory Agent Instructions",
    summary: "A requirement that should govern an agent's applicable workflow exists only in optional reference material with no reliable invocation path.",
    source: "ai",
    category: "AIE",
    areas: ["agent-context","documentation"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A mandatory approval, validation or ordering constraint is documented in a lazily loaded skill reference or subdocument, but the agent's entry point does not make retrieval obligatory for every invocation where the constraint applies. The control therefore depends on incidental browsing rather than an explicit workflow gate.",
    consequences: "An agent may skip required tests, approvals or security checks on routes that never load the hidden rule, creating inconsistent results or unauthorized behavior even while the documentation appears complete. The effect depends on whether another reliable mechanism already enforces the invariant.",
    detection: "Choose a rule claimed to be mandatory, identify the applicable tasks and follow the actual host instruction-loading path for each. Check whether the root skill or controlling workflow requires the relevant file before the affected action, and verify in representative executions that the constraint is present and followed. Exclude intentionally optional advice and references already enforced by independent runtime controls.",
    recommendations: "Mandatory constraints may need to reside in the always-applicable entry point or be tied to explicit, testable retrieval gates at the relevant branch. Keep detailed optional examples in references, but preserve a visible path to non-negotiable obligations and verify the host's actual loading behavior.",
    exceptions: "Branch-specific rules can correctly live in conditional references when the entry point deterministically selects that branch. An independent enforcement hook can also make a documentary duplication unnecessary.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
