import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "lossy-agent-handoff",
    name: "Lossy Agent Handoff",
    summary: "Agent handoffs omit decisions or pointers necessary to resume work safely.",
    source: "ai",
    category: "AIE",
    areas: ["agent-workflows","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "State is carried only in an expiring conversation or copied vaguely into a summary, without links to specifications, current branches, unresolved questions and authoritative artifacts.",
    consequences: "Agents repeat discovery, contradict prior decisions, or continue from obsolete code state.",
    detection: "Examine durable task records, branch and commit refs, accepted scope, decisions, blockers, test outcomes and next actions. Simulate a fresh-context handoff; compare the new agent's reconstruction with actual git status, files and CI. Flag only material missing, stale or unverified state that could change subsequent work. For multi-agent work, verify a fresh implementer can find exact consumer-facing interface methods, input/output contracts and error behavior, and durable per-task completion checkpoints; reconcile its next step against the task ledger and repository.",
    recommendations: "Record concise goal and remaining decisions with links to durable artifacts; timestamp transient facts and revalidate live state.",
    exceptions: "A short stateless task needs little handoff; do not duplicate a specification already linked and accessible.",
    supportingPublications: ["matt-pocock-skill-handoff", "matt-pocock-skill-chief-of-staff", "addy-osmani-agent-skill-context-engineering", "addy-osmani-agent-skill-incremental-implementation", "superpowers-skill-writing-plans", "superpowers-skill-subagent-driven-development", "superpowers-skill-executing-plans"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/handoff/SKILL.md","skills/in-progress/chief-of-staff/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
