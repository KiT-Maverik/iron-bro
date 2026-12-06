import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "installed-cli-depends-on-source-repository-directory",
  name: "Installed CLI Depends on the Source Repository Directory",
  summary: "A packaged CLI works from the development checkout but cannot locate its fixtures, configuration, or executable dependencies when invoked from a different directory.",
  source: "ai",
  category: "RLB",
  areas: ["tooling"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "An automation CLI intended to run from any repository may compute resource paths from process.cwd(), assume the source workspace contains fixture files, or depend on package-manager-specific wrappers. A local test through npm scripts or cargo run hides these assumptions. Installed invocations in other repositories or from a temporary directory then fail before making the intended request or silently resolve the wrong config.",
  consequences: "Agent workflows may fail on another machine, in CI, or from a different repo; loading the wrong nearby config can direct calls at an unintended environment. A successful in-repo smoke test gives false confidence about the published command's usability.",
  detection: "Review packaging/install scripts, resource path resolution, config search order, shell wrappers, and bundled fixture lookup. Install or build the CLI as users actually would, change into an unrelated directory such as /tmp, and run command -v, --help, --json doctor, and a fixture/offline or read-only operation. Compare behavior with the source-root run, and inspect for intentional project-local config expectations.",
  recommendations: "Resolve bundled resources relative to the installed module or executable, resolve user/project config from a documented location and explicit flags, and package required non-code assets. Test the installed artifact from a clean directory and in CI with no repository-local helper commands; document any intentionally project-bound configuration.",
  exceptions: "A CLI explicitly designed only for one repository or an in-repo development script can legitimately depend on that working directory. A command whose documented contract requires execution inside a project folder is not a general-purpose CLI portability defect.",
  supportingPublications: ["openai-skill-cli-creator"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/cli-creator/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
