import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "agent-skill-uses-incompatible-sdk-api",
    name: "Agent Skill Uses SDK API Incompatible with Installed Version",
    summary: "An agent skill prescribes a concrete SDK call or authentication pattern that is incompatible with the package version actually installed by a project.",
    source: "ai",
    category: "AIE",
    areas: ["agent-skills","dependencies"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An SDK-oriented skill may retain method names, argument shapes or credential lifecycle code from an obsolete SDK release. A coding agent that follows such an example can repeatedly generate implementations that fail to compile, authenticate or run against the project's locked dependency. The defect requires a demonstrable mismatch between a prescriptive skill example and the target API version; an example being old or unreviewed is not sufficient evidence.",
    consequences: "Generated code can repeatedly fail at compile or runtime, block feature delivery, or require unsafe workarounds such as downgrading an unrelated dependency or reverting a secure authentication flow. When several agents consume the same skill, one outdated pattern can propagate through multiple changes.",
    detection: "Locate explicit SDK method calls, credential setup or required parameters in a skill and identify the corresponding package in the target project's lockfile. Inspect declarations or version-matched authoritative documentation, then compile or execute a minimal representative example with the installed dependency. Record the exact incompatible signature and failure, and check whether the skill already documents a correct alternative for this version. Do not flag merely because the skill cites an older release.",
    remediation: "Correct or version-gate the specific incompatible instruction and replace its example with a minimal pattern verified against the supported package version. If multiple versions are genuinely supported, state the differences and selection rule instead of assuming one global signature. Add a small compilation/smoke test or representative skill evaluation, and validate the updated example in the target environment.",
    exceptions: "A pseudocode-only conceptual skill does not promise concrete SDK signatures; intentionally pinned old versions can use old APIs when they work. Deprecation without an actual incompatibility is a different concern; do not flag compatible aliases merely because newer documentation recommends alternatives.",
    supportingPublications: ["microsoft-skill-skill-creator"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/skill-creator/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
