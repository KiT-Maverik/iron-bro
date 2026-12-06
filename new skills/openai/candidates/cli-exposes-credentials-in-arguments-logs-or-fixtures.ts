import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "cli-exposes-credentials-in-arguments-logs-or-fixtures",
  name: "CLI Exposes Credentials in Arguments, Logs, or Fixtures",
  summary: "An automation-oriented CLI passes secrets on command lines, writes them in diagnostic output, or persists live authentication material in repository fixtures.",
  source: "ai",
  category: "SEC",
  areas: ["tooling","repository"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "A CLI wrapped around an authenticated service may accept tokens in ordinary command arguments, echo credentials in --json errors or doctor diagnostics, or save copied browser requests with Cookie/Authorization headers. Command arguments may be visible in process listings and shell history; printed output may flow into CI logs, agent transcripts, artifacts, and issue reports. A deliberately short-lived one-off token flag is different from using a secret-bearing flag as the routine integration contract. Shareable MCP launcher configurations can also contain literal live credentials in their command arguments or environment settings, leaking through commits and copied setup files.",
  consequences: "A leaked token can be reused by anyone who can read the history, log, build artifact, or fixture, subject to its permissions and lifetime. Even if the CLI itself completes successfully, distribution of captured output can expand exposure from one workstation to collaborators or external services.",
  detection: "Inspect authentication flags and environment precedence in developer/deployment CLIs, CI invocations, process arguments, command history, tracing, doctor/JSON output, error serializers and saved fixtures. Trace a recognizable fake token across success and failure paths; verify whether secret-bearing --token flags, echoed commands or CI artifacts expose material to a wider audience. Do not use real credentials. Inspect shareable MCP server configuration and launcher definitions for real secret literals, using inert canary values and without executing unknown startup commands.",
  recommendations: "Use environment variables, secure credential stores, or non-secret config for routine auth. Redact credentials and private headers from structured errors, verbose logs, fixtures, and exception messages; sanitize captured requests before commit. If explicit token flags are kept for exceptional use, document their exposure risks. Add regression tests with sentinel credentials across success, failure, and --json doctor paths; review existing leaks and rotate affected real secrets according to incident policy.",
  exceptions: "Local ephemeral testing with a consciously accepted token flag is not automatically a project defect when access and retention are controlled. Test fixtures containing inert dummy values and intentionally visible public API identifiers are not secrets.",
  supportingPublications: [
    "openai-skill-cli-creator",
    "vercel-agent-skill-vercel-cli-with-tokens",
    "awesome-copilot-mcp"
],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/cli-creator/SKILL.md","skills/.curated/cli-creator/references/agent-cli-patterns.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
