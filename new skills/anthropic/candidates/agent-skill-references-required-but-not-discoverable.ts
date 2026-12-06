import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "agent-skill-references-required-but-not-discoverable",
    name: "Agent Skill Requires References It Does Not Make Discoverable",
    summary: "A skill depends on bundled instructions, scripts or data files, but its agent-facing entry point provides no usable path or decision rule to obtain them before performing the task.",
    source: "ai",
    category: "AIE",
    areas: [
      "agent-skills",
      "agent-context"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Skills commonly divide an entry instruction from references and scripts to avoid loading everything into every turn. The separation becomes a defect when a required rule or input is only in a secondary file that the skill never names, names incorrectly, or fails to say when to open. The agent then works from an incomplete operational contract even though the missing material exists in the package.",
    consequences: "The agent may make incorrect assumptions about supported variants, duplicate helper code, or silently skip edge-case handling. Failures can differ across tasks, making the skill appear unreliable. A large always-loaded entry file can avoid missing context but unnecessarily increases context consumption.",
    detection: "Trace the installed skill's entry point and every referenced relative resource. Identify mandatory procedures or constraints stored outside the entry file. From a fresh agent session, run a task that genuinely needs each resource and inspect file-read calls and resulting output. Confirm the named paths resolve in the actual packaged skill and that lazy-loading rules do not hide required material.",
    recommendations: "Include precise relative paths and task-based retrieval cues in the SKILL.md body. Move only the minimum shared decision rules into the entry point; keep bulky or variant-specific material in references and scripts. Repair packaging so linked files are included. Test a basic task and a task requiring each secondary resource, with only the installed skill available.",
    exceptions: "Optional illustrative assets need not be loaded for every task. Hosts that inject the required resources automatically or provide an equivalent validated contract may not exhibit the failure.",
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
