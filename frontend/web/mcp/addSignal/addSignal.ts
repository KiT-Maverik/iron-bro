import { addSignal } from '@art/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@art/contracts/mcp';
import type { AddSignal_Input } from '@art/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleAddSignal(input: AddSignal_Input, ctx?: McpInvocationContext) {
  try {
    return mcpToolSuccess(await addSignal(input, requireMcpApiContext(ctx)));
  } catch (error) {
    return mcpToolFailure(error);
  }
}

export function registerAddSignal(server: McpServer): void {
  const tool = MCP_TOOL_DEFINITIONS.add_signal;
  server.registerTool(tool.name, {
    title: tool.title, description: tool.description,
    inputSchema: tool.inputSchema, outputSchema: tool.outputSchema,
    annotations: tool.annotations,
  }, (input, ctx) => handleAddSignal(input, ctx));
}
