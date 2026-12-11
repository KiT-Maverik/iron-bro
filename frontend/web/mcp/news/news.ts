import { getNews } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS, GetNews_Input_Schema } from '@iron-bro/contracts/mcp';
import type { GetNews_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleGetNews(input: GetNews_Input = {}, ctx?: McpInvocationContext) {
    try {
        GetNews_Input_Schema.parse(input);
        return mcpToolSuccess(await getNews(requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerGetNews(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_news;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetNews(input, ctx),
    );
}
