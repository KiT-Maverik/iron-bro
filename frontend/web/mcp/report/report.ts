import { MCP_TOOL_DEFINITIONS } from "@art/contracts/mcp";
import type { Report_Input } from "@art/contracts/mcp";
import type { McpServer } from "@modelcontextprotocol/server";

import { unavailableToolResult } from "../unavailable";

/**
 * Future handler must validate with Report_Validation_Schema, authenticate
 * the user and reconcile partial/full reports in a single DB transaction.
 */
export async function handleReport(_input: Report_Input) {
  return unavailableToolResult(MCP_TOOL_DEFINITIONS.report.name);
}

export function registerReport(server: McpServer): void {
  const tool = MCP_TOOL_DEFINITIONS.report;
  server.registerTool(tool.name, {
    title: tool.title,
    description: tool.description,
    inputSchema: tool.inputSchema,
    outputSchema: tool.outputSchema,
    annotations: tool.annotations,
  }, (input) => handleReport(input));
}
