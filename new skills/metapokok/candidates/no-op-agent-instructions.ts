import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "no-op-agent-instructions",
    name: "No-Op Agent Instructions",
    summary: "An always-loaded agent instruction has no distinct, observable effect on the behavior it is intended to control, despite consuming scarce context.",
    source: "ai",
    category: "AIE",
    areas: ["agent-context","agent-skills"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Generic directions such as 'be thorough' or 'write good code' specify neither a conditional decision nor an observable task constraint. The host may already produce that behavior by default, so retaining a long collection of such directives may compete with actionable project-specific guidance.",
    consequences: "Where the directive is consistently ineffective, it adds prompt maintenance and token expenditure without improving compliance. In limited context windows it may also crowd out specific instructions or evidence, potentially reducing reliability; do not infer that risk from wording alone.",
    detection: "Identify a particular directive and the behavior it purports to influence. On representative task cases, compare controlled runs with and without it, inspecting artifacts and tool decisions rather than the agent's self-description. Account for model variability, instruction ordering and task difficulty; a single unchanged answer is insufficient evidence of ineffectiveness.",
    recommendations: "Prefer task-specific decision rules, observable acceptance criteria or examples that demonstrably change behavior. Where evaluation shows no effect, consider removing or shortening the directive, while balancing prompt cost against potential changes across models and tasks.",
    exceptions: "Broad reminders may measurably improve a particular model's behavior even when they seem obvious. Low-cost safety reinforcement or explicitly required organizational wording should not be discarded solely because it looks generic.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents","matt-pocock-skill-retro"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md","skills/engineering/retro/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
