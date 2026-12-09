import {
    createSignalComment,
    getSignalComments,
    voteSignalComment,
    deleteSignalComment,
    reportSignalComment,
} from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type {
    CreateSignalComment_Input,
    GetSignalComments_Input,
    VoteSignalComment_Input,
    DeleteSignalComment_Input,
    ReportSignalComment_Input,
} from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleCreateSignalComment(input: CreateSignalComment_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await createSignalComment(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleGetSignalComments(input: GetSignalComments_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getSignalComments(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleVoteSignalComment(input: VoteSignalComment_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await voteSignalComment(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleDeleteSignalComment(input: DeleteSignalComment_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await deleteSignalComment(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleReportSignalComment(input: ReportSignalComment_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await reportSignalComment(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerCreateSignalComment(server: McpServer): void {
    const t = MCP_TOOL_DEFINITIONS.create_signal_comment;
    server.registerTool(
        t.name,
        {
            title: t.title,
            description: t.description,
            inputSchema: t.inputSchema,
            outputSchema: t.outputSchema,
            annotations: t.annotations,
        },
        (input, ctx) => handleCreateSignalComment(input, ctx),
    );
}
export function registerGetSignalComments(server: McpServer): void {
    const t = MCP_TOOL_DEFINITIONS.get_signal_comments;
    server.registerTool(
        t.name,
        {
            title: t.title,
            description: t.description,
            inputSchema: t.inputSchema,
            outputSchema: t.outputSchema,
            annotations: t.annotations,
        },
        (input, ctx) => handleGetSignalComments(input, ctx),
    );
}
export function registerVoteSignalComment(server: McpServer): void {
    const t = MCP_TOOL_DEFINITIONS.vote_signal_comment;
    server.registerTool(
        t.name,
        {
            title: t.title,
            description: t.description,
            inputSchema: t.inputSchema,
            outputSchema: t.outputSchema,
            annotations: t.annotations,
        },
        (input, ctx) => handleVoteSignalComment(input, ctx),
    );
}
export function registerDeleteSignalComment(server: McpServer): void {
    const t = MCP_TOOL_DEFINITIONS.delete_signal_comment;
    server.registerTool(
        t.name,
        {
            title: t.title,
            description: t.description,
            inputSchema: t.inputSchema,
            outputSchema: t.outputSchema,
            annotations: t.annotations,
        },
        (input, ctx) => handleDeleteSignalComment(input, ctx),
    );
}
export function registerReportSignalComment(server: McpServer): void {
    const t = MCP_TOOL_DEFINITIONS.report_signal_comment;
    server.registerTool(
        t.name,
        {
            title: t.title,
            description: t.description,
            inputSchema: t.inputSchema,
            outputSchema: t.outputSchema,
            annotations: t.annotations,
        },
        (input, ctx) => handleReportSignalComment(input, ctx),
    );
}
