import { getPrivateSets, savePrivateSet, deletePrivateSet } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { GetPrivateSets_Input, SavePrivateSet_Input, DeletePrivateSet_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';
export async function handleGetPrivateSets(input: GetPrivateSets_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getPrivateSets(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleSavePrivateSet(input: SavePrivateSet_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await savePrivateSet(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleDeletePrivateSet(input: DeletePrivateSet_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await deletePrivateSet(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export function registerGetPrivateSets(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_private_sets;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetPrivateSets(input, ctx),
    );
}
export function registerSavePrivateSet(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.save_private_set;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleSavePrivateSet(input, ctx),
    );
}
export function registerDeletePrivateSet(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.delete_private_set;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleDeletePrivateSet(input, ctx),
    );
}
