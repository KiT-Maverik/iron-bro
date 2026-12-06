import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "agent-sdk-skill-uses-unverified-api-contract",
    name: "Agent SDK Skill Uses an Unverified API Contract",
    summary: "An agent skill directs generation of SDK calls using API names or signatures that were not checked against the installed package version.",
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
    problem: "SDKs evolve: argument names, available methods and authentication patterns may change while an agent skill keeps older examples. A copied instruction that merely says to use an API without binding it to an installed package version or current trusted reference can repeatedly generate code that looks plausible but does not compile or authenticate.",
    consequences: "The same broken implementation pattern recurs across agent-generated work, consuming debugging effort and possibly selecting deprecated, insecure or unsupported interfaces. Failures depend on installed version and compatibility shims.",
    detection: "Read the skill's code snippets and package metadata, the project's lockfile and installed SDK API declarations or authoritative version-matched docs. Compare required parameters and lifecycle/auth semantics; generate a minimal compilation or smoke test for representative tasks. Distinguish a demonstrably incompatible signature from harmless older syntax that the installed version still supports.",
    remediation: "Update the skill to state supported package versions and a process for checking live SDK API docs before generating calls. Replace broken examples with minimal verified ones, add a version-pinned smoke/evaluation fixture and avoid copy-pasting a full external API reference into always-loaded context.",
    exceptions: "Stable, deliberately version-pinned integrations can retain old signatures when their installed version supports them. A conceptual skill without concrete SDK calls needs a different correctness check.",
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
