import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "non-exhaustive-agent-completion-criteria",
    name: "Non-Exhaustive Agent Completion Criteria",
    summary: "A checkable workflow requires full coverage of a bounded input set but its completion rule allows a sample or partial result to count as finished.",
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
    problem: "The assignment requires an agent to account for every relevant changed file, rule, test case or other identifiable item, yet its exit condition only asks for a summary or any examples. An agent can truthfully satisfy the written criterion while leaving unprocessed items. This differs from vague completion criteria: the written test may be perfectly checkable but uses the wrong coverage quantifier.",
    consequences: "If a partial result is accepted as complete, production changes or audits may omit entire requirements, files or risk cases without recording them as unresolved. Human reviewers may infer comprehensive coverage and make decisions based on missing evidence.",
    detection: "Identify the authorized scope and its concrete inventory of required items. Compare the workflow's acceptance rule with that inventory and construct an incomplete example that still passes the rule. Inspect whether actual runs record all items or silently skip some branches. Distinguish an explicitly approved sample-based review from a required exhaustive audit, and define what 'all' means before judging completeness.",
    recommendations: "Use a bounded inventory or equivalent checklist whose items require explicit evidence, disposition or documented exclusion. Where resource limits legitimately require sampling, state the sampling rule and label the remaining work as not covered rather than treating it as a completed exhaustive pass.",
    exceptions: "Authorized sampling, exploratory reconnaissance and open-ended discovery tasks do not need artificial exhaustiveness. A completed inventory can still use partial deeper inspection if the owner explicitly accepts that scope and the report distinguishes inspected from uninspected material.",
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
