import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "vague-agent-completion-criteria",
    name: "Vague Agent Completion Criteria",
    summary: "A task or skill can declare itself complete without producing evidence that the requested outcome or required coverage has been achieved.",
    source: "ai",
    category: "AIE",
    areas: ["agent-workflows","agent-skills"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A consequential step uses an exit condition such as 'understand enough', 'finish reviewing' or 'ensure quality' without identifying what observable artifact, investigation result or decision would distinguish completion from an unfinished task. The ambiguity concerns an actual required outcome, not the absence of arbitrary numeric metrics.",
    consequences: "If agents stop without checking the intended outcome, required investigation steps can be silently skipped, incomplete changes presented as done and follow-up work repeated. Human reviewers may be unable to distinguish a completed run from a polished but unsupported status message.",
    detection: "Identify the stated goal and any required cases, files or acceptance conditions. For each terminal branch, inspect whether an agent could legitimately say 'done' while omitting one required outcome. Compare recorded run artifacts and verification evidence against the user-authorized success criteria; use concrete counterexamples of incomplete work. Distinguish exploratory milestones that need reasoned judgment from measurable deliverables that are simply left undefined.",
    recommendations: "Define observable evidence and explicit coverage expectations at the important decision boundary. Where a result remains subjective, request the reasoning and unresolved questions rather than inventing arbitrary thresholds; evaluate candidate criteria against incomplete example runs.",
    exceptions: "Exploratory research, creative work and open-ended diagnosis can justifiably use judgment-based milestones. A checkable outcome need not always be binary or numerically scored if the workflow specifies what evidence makes completion defensible.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents", "superpowers-skill-writing-plans"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
