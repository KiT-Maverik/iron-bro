import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "mcp-errors-omit-actionable-recovery-context",
    name: "MCP Errors Omit Actionable Recovery Context",
    summary: "MCP tools collapse distinct failures into generic errors that do not tell an agent whether to retry, correct input, refresh credentials or stop.",
    source: "ai",
    category: "AIE",
    areas: ["mcp","tooling"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An MCP tool can fail because of malformed arguments, a missing resource, denied access, rate limiting or an upstream outage. If every case returns an opaque failure or success-shaped empty data, autonomous callers cannot select a safe next step. The problem is insufficient machine-usable failure classification, not absence of a verbose explanation or exposure of internal stack traces.",
    consequences: "An agent may retry invalid calls repeatedly, misinterpret unauthorized results as missing data, or report false success. Debugging also costs more tool invocations and can exacerbate rate limiting.",
    detection: "Trace error mapping from downstream service calls to MCP tool responses. Exercise known 400-like input errors, 401/403 access failures, 404, 429 and transient 5xx/timeouts. Check for stable failure types, user-safe messages, retryability cues and useful valid argument guidance while confirming that secrets and internal implementation details are not returned.",
    recommendations: "Consider protocol-appropriate errors with stable classes, safe context and recovery cues that distinguish invalid input, denied access and retryable failures. Private correlated diagnostics and agent recovery tests can improve usefulness without revealing secrets.",
    exceptions: "An unrecoverable security-sensitive denial should not reveal which resource exists or the user's permissions. Minimal public error messages are appropriate when a stable internal code or safe correlation mechanism still distinguishes important cases.",
    supportingPublications: ["microsoft-skill-mcp-builder"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/mcp-builder/SKILL.md",".github/skills/mcp-builder/reference/mcp_best_practices.md"],
    status: 'integration-reviewed',
} as const;

export default candidate;
