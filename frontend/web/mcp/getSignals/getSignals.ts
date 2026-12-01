import {
  MCP_TOOL_DEFINITIONS,
  ReportRequired_Error_Schema,
} from "@art/contracts/mcp";
import type { GetSignals_Input } from "@art/contracts/mcp";
import type { ReportRequiredError } from "@art/db/safe";
import type { McpServer } from "@modelcontextprotocol/server";

import { unavailableToolResult } from "../unavailable";

/**
 * Convert the canonical pending-report error into an MCP tool error.
 * Preserve the request ID, unreported checks, missing facets, company flag,
 * and full agent-facing recovery instructions. This is used by the future
 * authenticated getSignals service when it detects an unfinished free review.
 */
export function reportRequiredToolResult(pending: ReportRequiredError) {
  const payload = ReportRequired_Error_Schema.parse(pending);
  return {
    isError: true as const,
    content: [{ type: "text" as const, text: JSON.stringify(payload) }],
  };
}

/** Isolated business handler; replace after authentication/DB implementation. */
export async function handleGetSignals(_input: GetSignals_Input) {
  return unavailableToolResult(MCP_TOOL_DEFINITIONS.get_signals.name);
}

export function registerGetSignals(server: McpServer): void {
  const tool = MCP_TOOL_DEFINITIONS.get_signals;
  server.registerTool(tool.name, {
    title: tool.title,
    description: tool.description,
    inputSchema: tool.inputSchema,
    outputSchema: tool.outputSchema,
    annotations: tool.annotations,
  }, (input) => handleGetSignals(input));
}
