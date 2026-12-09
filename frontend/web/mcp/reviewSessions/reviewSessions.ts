import {
    startReview,
    nextBatch,
    getCurrentReviewSession,
    getPendingSignals,
    closeReview,
    anonymizeReviewSession,
    getReviewSession,
    getReviewSessionResults,
} from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type {
    StartReview_Input,
    NextBatch_Input,
    GetPendingSignals_Input,
    CloseReview_Input,
    AnonymizeReviewSession_Input,
    GetReviewSession_Input,
    GetReviewSessionResults_Input,
} from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

const invoke = async <T extends Record<string, unknown>>(action: () => Promise<T>) => {
    try {
        return mcpToolSuccess(await action());
    } catch (error) {
        return mcpToolFailure(error);
    }
};

export const handleStartReview = (input: StartReview_Input, ctx?: McpInvocationContext) =>
    invoke(() => startReview(input, requireMcpApiContext(ctx)));
export const handleNextBatch = (input: NextBatch_Input, ctx?: McpInvocationContext) =>
    invoke(() => nextBatch(input, requireMcpApiContext(ctx)));
export const handleGetCurrentReviewSession = (_input: Record<string, never>, ctx?: McpInvocationContext) =>
    invoke(() => getCurrentReviewSession(requireMcpApiContext(ctx)));
export const handleGetPendingSignals = (input: GetPendingSignals_Input, ctx?: McpInvocationContext) =>
    invoke(() => getPendingSignals(input, requireMcpApiContext(ctx)));
export const handleCloseReview = (input: CloseReview_Input, ctx?: McpInvocationContext) =>
    invoke(() => closeReview(input, requireMcpApiContext(ctx)));
export const handleAnonymizeReviewSession = (input: AnonymizeReviewSession_Input, ctx?: McpInvocationContext) =>
    invoke(() => anonymizeReviewSession(input, requireMcpApiContext(ctx)));
export const handleGetReviewSession = (input: GetReviewSession_Input, ctx?: McpInvocationContext) =>
    invoke(() => getReviewSession(input, requireMcpApiContext(ctx)));

export const handleGetReviewSessionResults = (input: GetReviewSessionResults_Input, ctx?: McpInvocationContext) =>
    invoke(() => getReviewSessionResults(input, requireMcpApiContext(ctx)));

export function registerGetReviewSessionResults(server: McpServer) {
    const tool = MCP_TOOL_DEFINITIONS.get_review_session_results;
    server.registerTool(tool.name, tool, (input, ctx) => handleGetReviewSessionResults(input, ctx));
}
export function registerStartReview(server: McpServer) {
    const tool = MCP_TOOL_DEFINITIONS.start_review;
    server.registerTool(tool.name, tool, (input, ctx) => handleStartReview(input, ctx));
}
export function registerNextBatch(server: McpServer) {
    const tool = MCP_TOOL_DEFINITIONS.next_batch;
    server.registerTool(tool.name, tool, (input, ctx) => handleNextBatch(input, ctx));
}
export function registerGetCurrentReviewSession(server: McpServer) {
    const tool = MCP_TOOL_DEFINITIONS.get_current_review_session;
    server.registerTool(tool.name, tool, (input, ctx) => handleGetCurrentReviewSession(input, ctx));
}
export function registerGetPendingSignals(server: McpServer) {
    const tool = MCP_TOOL_DEFINITIONS.get_pending_signals;
    server.registerTool(tool.name, tool, (input, ctx) => handleGetPendingSignals(input, ctx));
}
export function registerCloseReview(server: McpServer) {
    const tool = MCP_TOOL_DEFINITIONS.close_review;
    server.registerTool(tool.name, tool, (input, ctx) => handleCloseReview(input, ctx));
}
export function registerGetReviewSession(server: McpServer) {
    const tool = MCP_TOOL_DEFINITIONS.get_review_session;
    server.registerTool(tool.name, tool, (input, ctx) => handleGetReviewSession(input, ctx));
}

export function registerAnonymizeReviewSession(server: McpServer) {
    const tool = MCP_TOOL_DEFINITIONS.anonymize_review_session;
    server.registerTool(tool.name, tool, (input, ctx) => handleAnonymizeReviewSession(input, ctx));
}
