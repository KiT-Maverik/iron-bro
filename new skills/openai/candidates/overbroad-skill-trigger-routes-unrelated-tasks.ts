import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "overbroad-skill-trigger-routes-unrelated-tasks",
  name: "Overbroad Skill Trigger Routes Unrelated Agent Tasks",
  summary: "A skill's discovery metadata matches requests outside its real capability, causing the agent to load or execute irrelevant instructions before understanding the user's task.",
  source: "ai",
  category: "AIE",
  areas: ["agent-skills","agent-context"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: ["codex"],
  problem: "In skill-based agents, the name and description decide when a SKILL.md is loaded. A vague description such as 'helps with development' can match unrelated tasks even when the skill body is narrowly about a particular workflow or tool. The agent may then follow steps that assume nonexistent files, permissions, or user intent. Conversely, metadata that omits actual trigger phrases can make a required workflow undiscoverable. The issue is mismatch between advertised trigger and executable scope, not simply a long description.",
  consequences: "On matching requests, the agent may burn context on irrelevant instructions, choose the wrong tool, attempt unrelated writes, or skip the appropriate skill. In automation with side effects, mistaken routing can initiate operations whose prerequisites the user did not supply. These outcomes depend on actual routing behavior, not on an isolated wording preference.",
  detection: "Enumerate discoverable skill names/descriptions and read the corresponding bodies. For each suspect skill, write a few representative in-scope, adjacent-but-out-of-scope, and clearly unrelated user requests. Compare expected routing with actual skill selection in the target host or its available skill tests; inspect whether the body assumes a provider, path, permission, or action absent from the advertised trigger. Report only demonstrated ambiguous or incorrect selection, with the triggering request and conflicting instruction.",
  remediation: "Tighten the description to specify the supported action, required artifacts/providers, and explicit non-trigger cases; separate unrelated capabilities when selection cannot be made reliably. Keep prerequisite and tool-use detail in the body rather than an unbounded trigger description. Re-run positive and negative routing cases after the change, and confirm legitimate workflows remain discoverable.",
  exceptions: "General-purpose skills deliberately intended for many kinds of tasks may use broad triggers if their body truly adapts safely. Do not flag a short description without evidence of incorrect selection, or a host that selects skills explicitly rather than by metadata.",
  supportingPublications: ["openai-skill-skill-creator"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.system/skill-creator/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
