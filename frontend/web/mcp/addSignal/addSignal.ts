import { MCP_TOOL_DEFINITIONS } from "@art/contracts/mcp";
import type { AddSignal_Input } from "@art/contracts/mcp";
import type { McpServer } from "@modelcontextprotocol/server";

import { unavailableToolResult } from "../unavailable";

/**
 * Future handler must validate with AddSignal_Validation_Schema and use the
 * authenticated user ID. Adding a signal is editorial proposal, not publish.
 */
export async function handleAddSignal(_input: AddSignal_Input) {
  return unavailableToolResult(MCP_TOOL_DEFINITIONS.add_signal.name);
}

export function registerAddSignal(server: McpServer): void {
  const tool = MCP_TOOL_DEFINITIONS.add_signal;
  server.registerTool(tool.name, {
    title: tool.title,
    description: tool.description,
    inputSchema: tool.inputSchema,
    outputSchema: tool.outputSchema,
    annotations: tool.annotations,
  }, (input) => handleAddSignal(input));
}
