import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "agent-skill-changed-without-representative-execution-tests",
    name: "Agent Skill Changed Without Representative Execution Tests",
    summary: "A substantive change to an executable agent skill is accepted based solely on reading the instructions or on a demonstration prompt, without running realistic tasks against its intended behavior.",
    source: "ai",
    category: "TST",
    areas: [
      "agent-skills",
      "tests"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An agent skill is operational guidance, not just documentation: changes to order, constraints, resources or examples can affect tool use and outputs. A plausible text diff cannot establish that the agent follows the desired workflow on actual inputs. The defect is especially relevant for skills that generate files, modify code or perform verifiable transformations.",
    consequences: "A regression may go undetected until the skill is invoked on a different input, with malformed artifacts, skipped verification or excessive tool use. Reviewers cannot distinguish improvement from a convincing but untested rewrite.",
    detection: "Inspect skill change history or CI and locate stored prompts, input fixtures, expected outcomes and execution results for the changed behavior. Run several representative tasks on the intended host with the candidate skill; collect outputs and transcripts and check task-specific success criteria. Do not treat the presence of a test filename as evidence tests ran. Include a realistic agent task testing compliance under competing or time-pressured instructions, not only syntactic or happy-path evaluation.",
    recommendations: "Create a small fixture-based execution suite covering the intended workflow, an edge case and a failure path. Define observable output or behavior checks, run them on the actual skill version and store results with the change. Expand cases when a regression reveals a new class of failure; apply human review for inherently subjective outputs.",
    exceptions: "Purely editorial edits that cannot change agent behavior may justify lighter checks. An experimental skill can be labeled unverified rather than misrepresented as production-ready.",
    supportingPublications: ["anthropic-skill-creator", "anthropic-skill-creator-evaluation-schemas", "superpowers-skill-writing-skills"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/skill-creator/SKILL.md",
      "skills/skill-creator/references/schemas.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
