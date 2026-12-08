import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "agent-skill-description-omits-invocation-context",
    name: "Agent Skill Description Omits Invocation Context",
    summary: "An installed agent skill exists but its discovery description does not state the requests or situations that should activate it, so relevant tasks run without the intended instructions.",
    source: "ai",
    category: "AIE",
    areas: [
      "agent-skills"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Many skill loaders choose whether to open a skill from its name and frontmatter description, before seeing the body. A description that merely names a domain or states what the skill contains, without recognizable trigger situations, makes legitimate user requests difficult to match. Conversely, an overbroad description can activate the skill for unrelated work. This is a routing failure, not a judgment about the quality of the body.",
    consequences: "When the needed skill is skipped, an agent may re-invent project-specific procedures, omit required checks or produce an output that violates the skill's contract. When unrelated skills load, they can add context cost and conflicting guidance. Impact depends on how the host actually discovers and selects skills.",
    detection: "Inventory deployed SKILL.md frontmatter and the host's discovery mechanism. For each relevant skill, compare the description with concrete user tasks it should and should not serve. Construct realistic positive and difficult near-negative prompts, including paraphrases, and record whether the host selected the skill. Confirm that any failure is due to discovery rather than a disabled skill, missing installation or user override.",
    recommendations: "Rewrite the description to say what the skill accomplishes, when to invoke it and relevant boundaries, in language real users employ. Keep implementation instructions in the body. Rerun the same positive and near-negative routing cases; confirm fewer misses without introducing unrelated activations. Version the cases so later changes can be checked.",
    exceptions: "No issue exists when the host deterministically invokes the skill by explicit command or configuration without description-based routing. A deliberately narrowly scoped skill should not trigger for adjacent but unsupported tasks.",
    supportingPublications: [
      "anthropic-skill-creator"
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/skill-creator/SKILL.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
