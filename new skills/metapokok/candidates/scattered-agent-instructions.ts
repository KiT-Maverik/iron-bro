import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "scattered-agent-instructions",
    name: "Scattered Agent Instructions",
    summary: "Rules and exceptions needed to apply one agent workflow decision are split across documents without a reliable way to read them together.",
    source: "ai",
    category: "AIE",
    areas: ["documentation","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An instruction concept is defined in one file, qualified in another and used elsewhere without a visible link or clear retrieval condition. An agent can encounter the rule but not the caveat that changes its permitted actions. This is fragmentation of one meaning, not several duplicate copies of the same normative rule.",
    consequences: "If the caveats or prerequisites are missed, equivalent runs can apply inconsistent requirements, perform an action under the wrong conditions or stop unnecessarily. Maintainers may change one fragment without realizing a linked rule needs the same revision.",
    detection: "Choose a concrete decision (for example, when to run a destructive tool) and trace every definition, exception and required prerequisite across the loaded instructions and pointers. In realistic invocation paths, check whether the agent receives the entire decision context before acting. Exclude deliberately independent branches with clear, reliable references.",
    recommendations: "Co-locating the applicable definition, decision rule and caveats can make the workflow understandable at a single decision point. Separate task-specific branches may remain in references when the entry point reliably discovers them; evaluate retrieval behavior rather than flattening every document.",
    exceptions: "A well-linked instruction hierarchy with explicit conditional branches is legitimate even if the material spans several files. Separate rules that merely share terminology do not require forced co-location.",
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
