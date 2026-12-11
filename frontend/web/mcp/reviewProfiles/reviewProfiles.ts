import { getReviewProfiles, saveReviewProfile } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { GetReviewProfiles_Input, SaveReviewProfile_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleGetReviewProfiles(input: GetReviewProfiles_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getReviewProfiles(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleSaveReviewProfile(input: SaveReviewProfile_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await saveReviewProfile(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export function registerGetReviewProfiles(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_review_profiles;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetReviewProfiles(input, ctx),
    );
}
export function registerSaveReviewProfile(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.save_review_profile;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleSaveReviewProfile(input, ctx),
    );
}
