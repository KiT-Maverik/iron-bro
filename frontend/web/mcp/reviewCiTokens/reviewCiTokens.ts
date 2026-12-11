import { createReviewCiToken, revokeReviewCiToken } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { CreateReviewCiToken_Input, RevokeReviewCiToken_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';
export async function handleCreateReviewCiToken(input: CreateReviewCiToken_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await createReviewCiToken(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleRevokeReviewCiToken(input: RevokeReviewCiToken_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await revokeReviewCiToken(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export function registerCreateReviewCiToken(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.create_review_ci_token;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleCreateReviewCiToken(input, ctx),
    );
}
export function registerRevokeReviewCiToken(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.revoke_review_ci_token;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleRevokeReviewCiToken(input, ctx),
    );
}
