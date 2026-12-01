import { MCP_TOOL_DEFINITIONS } from "@art/contracts/mcp";
import type { GetSignalsPremium_Input } from "@art/contracts/mcp";
import type { McpServer } from "@modelcontextprotocol/server";

import { unavailableToolResult } from "../unavailable";

/** Isolated premium tool logic; entitlement must be verified by the server. */
export async function handleGetSignalsPremium(_input: GetSignalsPremium_Input) {
  return unavailableToolResult(MCP_TOOL_DEFINITIONS.get_signals_premium.name);
}

export function registerGetSignalsPremium(server: McpServer): void {
  const tool = MCP_TOOL_DEFINITIONS.get_signals_premium;
  server.registerTool(tool.name, {
    title: tool.title,
    description: tool.description,
    inputSchema: tool.inputSchema,
    outputSchema: tool.outputSchema,
    annotations: tool.annotations,
  }, (input) => handleGetSignalsPremium(input));
}
