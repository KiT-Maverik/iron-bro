import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "cli-json-contract-breaks-on-error-paths",
  name: "CLI JSON Contract Breaks on Error Paths",
  summary: "A CLI exposes a --json interface for agents but prints unstructured status text or inconsistent errors, making failing calls impossible to parse or reliably act upon.",
  source: "ai",
  category: "AIE",
  areas: ["tooling","agent-workflows"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "An agent-facing CLI may return machine-readable data only on success, while auth failures, rate limits, invalid input, network timeouts, or incomplete uploads print banners, stack traces, or mixed progress text to stdout. Commands may also exit zero after a partial or failed operation. Callers cannot distinguish a completed write from a recoverable failure by parsing the declared interface and exit status. This is a broken programmatic contract, not simply a preference for JSON formatting.",
  consequences: "Automated agents may treat failures as empty success, retry a completed side effect, silently skip records, or abandon an otherwise recoverable workflow. Human diagnostics also become harder when errors lack a stable category or actionable next step. The impact grows where scripts chain multiple CLI commands.",
  detection: "Find the documented JSON mode and all command families. Exercise at least one read and one write/dry-run command plus invalid flags, missing auth, HTTP 4xx/5xx, timeout, pagination failure, and incomplete transfer using mocks or fixtures. Parse stdout as exactly one declared JSON value and inspect stderr and exit code separately; record the specific command and failure response. Confirm the contract actually promises structured output before reporting.",
  recommendations: "Define a stable success and failure envelope or documented API passthrough, keep progress messages off JSON stdout, return nonzero exit codes for incomplete operations, and categorize errors without secret leakage. Standardize common authentication, pagination, and HTTP error handling while allowing command-specific details. Add CLI integration tests that parse --json on failure and verify exit status, and smoke-test installed binaries rather than only internal functions.",
  exceptions: "Human-only commands without a structured-output promise may use text output. Intentional streaming NDJSON, binary output, or separate progress channels are valid when explicitly documented and handled by consumers.",
  supportingPublications: ["openai-skill-cli-creator"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/cli-creator/SKILL.md","skills/.curated/cli-creator/references/agent-cli-patterns.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
