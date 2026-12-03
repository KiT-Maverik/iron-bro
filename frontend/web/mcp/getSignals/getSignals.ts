import { getSignals, McpApiError } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS, ReportRequired_Error_Schema } from '@iron-bro/contracts/mcp';
import type { GetSignals_Input } from '@iron-bro/contracts/mcp';
import type { ReportRequiredError } from '@iron-bro/db/safe';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export function reportRequiredToolResult(pending: ReportRequiredError) {
    const payload = ReportRequired_Error_Schema.parse(pending);
    return { isError: true as const, content: [{ type: 'text' as const, text: JSON.stringify(payload) }] };
}

export async function handleGetSignals(input: GetSignals_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getSignals(input, requireMcpApiContext(ctx)));
    } catch (error) {
        if (error instanceof McpApiError && error.code === 'REPORT_REQUIRED') {
            const pending = ReportRequired_Error_Schema.safeParse(error.details);
            if (pending.success) return reportRequiredToolResult(pending.data);
        }
        return mcpToolFailure(error);
    }
}

export function registerGetSignals(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_signals;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetSignals(input, ctx),
    );
}
