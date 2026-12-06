import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "weak-skill-invocation-trigger",
    name: "Weak Skill Invocation Trigger",
    summary: "A skill's discovery text fails to name the situations that should invoke it.",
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
    problem: "The always-loaded description or navigation pointer lacks distinct trigger branches, so an agent misses a relevant skill despite its existence.",
    consequences: "Important procedures are not reached reliably, producing inconsistent agent results.",
    detection: "Compare documented invocation intent with the skill description. Look for absent leading task words, missing branches or generic wording that cannot discriminate when to load the skill.",
    remediation: "Rewrite the pointer around the task and distinct trigger cases; test invocation with representative prompts.",
    exceptions: "User-invoked skills intentionally need not have autonomous triggers. Invocation reliability is model-dependent and must be tested rather than assumed.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Writing for Agents", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/writing-for-agents/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md","skills/productivity/writing-for-agents/SKILL-MECHANICS.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
