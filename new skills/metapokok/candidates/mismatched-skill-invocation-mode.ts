import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "mismatched-skill-invocation-mode",
    name: "Mismatched Skill Invocation Mode",
    summary: "A skill's model-invocation setting prevents an intended automatic workflow from reaching it or exposes a manual-only command as unnecessary always-loaded discovery metadata.",
    source: "ai",
    category: "AIE",
    areas: ["agent-skills","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A procedure required for agent-directed tasks is configured as manual-only and cannot be called through the host's discovery system, or a strictly human-invoked procedure unnecessarily registers an always-visible model trigger that steals context or activates on unrelated requests. The mismatch depends on the actual intended invocation contract and host behavior, not the value of a config flag alone.",
    consequences: "If the intended route is unavailable, required procedures can be silently bypassed or inaccessible to other agent skills. If an unnecessary trigger is always loaded, it can add persistent prompt overhead and cause irrelevant activations depending on host routing behavior.",
    detection: "Inspect the skill frontmatter, host-specific invocation controls, discovery index and callers. Establish whether the skill is supposed to be invoked by the user, the model or another skill. Test representative permitted requests and attempts to reach the skill through the intended route, including related parent-router behavior. Distinguish a disabled discovery mode from weak wording in an otherwise discoverable skill.",
    recommendations: "Choose model-reachable or explicit manual invocation according to the real workflow, then align metadata and routing with that choice. A compact parent route or directly invokable reference may suit shared procedures; validate activation and nonactivation cases rather than prescribing automatic discovery universally.",
    exceptions: "A deliberate manual-only command is valid when the human must explicitly opt in. A model-visible skill can remain valid even when users sometimes invoke it manually. The exact capabilities vary across agent hosts and must be verified.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL-MECHANICS.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
