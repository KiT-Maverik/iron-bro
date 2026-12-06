import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "negative-only-agent-steering",
    name: "Negative-Only Agent Steering",
    summary: "An agent instruction forbids a class of behavior at a decision point but supplies no usable alternative, leaving the agent unable to choose a compliant next action.",
    source: "ai",
    category: "AIE",
    areas: ["prompts","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A workflow repeatedly lists prohibited responses or steps yet does not state the desired route when that situation occurs. If the agent must make the same choice during actual work, the rule may leave it with competing guesses, a stalled plan or an unsupported substitution; negative wording by itself is not evidence of failure.",
    consequences: "If the compliant path is unspecified, an agent may repeat the forbidden approach, abandon an otherwise feasible task or improvise an unsafe alternative. Such results can waste review cycles or bypass intended operational constraints; impact depends on what choice the rule was meant to govern.",
    detection: "Locate a concrete forbidden action and the task branch in which the constraint is applied. Ask what positive action remains authorized and whether the instruction specifies that route. Run representative examples with and without an explicit safe target, inspect the actual tool choices or artifacts, and distinguish demonstrable noncompliance from harmless negative wording.",
    recommendations: "Pair important prohibitions with a positively described, authorized alternative or explicit escalation/stop condition. Keep non-negotiable safety restrictions intact and test whether the revised instruction produces clearer decisions across representative scenarios.",
    exceptions: "A hard rule that unambiguously says an action must never occur may be sufficient without a positive replacement, especially when stopping is the correct outcome. Do not assume that any use of 'do not' makes an instruction ineffective.",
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
