import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "missing-automated-quality-guardrails",
    name: "Missing Automated Quality Guardrails",
    summary: "Routine mechanical defects are not blocked by executable project checks.",
    source: "ai",
    category: "EFC",
    areas: ["ci-cd","repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A repository repeatedly suffers syntax, import, formatting or type violations that an available linter, typechecker or test suite could catch, but the checks are absent, disabled, or not wired into CI. Recurring objectively checkable coding-agent violations may also persist only in chat feedback or prose when no test, schema, static rule or CI gate enforces the repository invariant.",
    consequences: "Automated contributions repeatedly regress on preventable errors and reviews waste time rechecking mechanics.",
    detection: "Identify documented mandatory checks and recurring defect classes. Map each check to the exact workflow command, trigger, branch condition and merge-required status; verify exit-code propagation. Introduce a controlled representative failing fixture to show whether the final merge path blocks it, while recognizing intentionally lighter draft/develop gates. Inspect repeated agent PR failures and verify with an invalid fixture whether the actual required checks reliably reject the recurring violation.",
    recommendations: "Wire existing checks into a reliable gate and add a narrowly targeted rule for recurring mechanical mistakes.",
    exceptions: "Experimental repos or intentionally untested prototypes may accept the cost; do not require every possible check by default.",
    supportingPublications: [
    "matt-pocock-skill-retro",
    "addy-osmani-agent-skill-constraint-driven-development",
    "addy-osmani-agent-skill-ci-cd-and-automation",
    "awesome-copilot-harness"
],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/retro/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
