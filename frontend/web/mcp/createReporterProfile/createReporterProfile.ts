import { createReporterProfile } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { CreateReporterProfile_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleCreateReporterProfile(input: CreateReporterProfile_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await createReporterProfile(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerCreateReporterProfile(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.create_reporter_profile;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleCreateReporterProfile(input, ctx),
    );
}
