import { MCP_TOOL_DEFINITIONS } from "@art/contracts/mcp";
import { createMcpHandler } from "mcp-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Transport-only scaffold. No tools can access data until authentication,
 * ownership checks, DB persistence and service handlers are implemented.
 *
 * A single Streamable HTTP endpoint handles tool discovery (tools/list)
 * and invocation (tools/call). Do not add one HTTP route per MCP tool.
 */
function notConfigured(toolName: string) {
  return {
    isError: true as const,
    content: [{
      type: "text" as const,
      text: `SERVICE_NOT_CONFIGURED: ${toolName} is not yet available. No data was read or changed.`,
    }],
  };
}

const handler = createMcpHandler((server) => {
  const free = MCP_TOOL_DEFINITIONS.get_signals;
  server.registerTool(free.name, {
    title: free.title,
    description: free.description,
    inputSchema: free.inputSchema,
    outputSchema: free.outputSchema,
    annotations: free.annotations,
  }, async () => notConfigured(free.name));

  const premium = MCP_TOOL_DEFINITIONS.get_signals_premium;
  server.registerTool(premium.name, {
    title: premium.title,
    description: premium.description,
    inputSchema: premium.inputSchema,
    outputSchema: premium.outputSchema,
    annotations: premium.annotations,
  }, async () => notConfigured(premium.name));

  const report = MCP_TOOL_DEFINITIONS.report;
  server.registerTool(report.name, {
    title: report.title,
    description: report.description,
    inputSchema: report.inputSchema,
    outputSchema: report.outputSchema,
    annotations: report.annotations,
  }, async () => notConfigured(report.name));

  const addSignal = MCP_TOOL_DEFINITIONS.add_signal;
  server.registerTool(addSignal.name, {
    title: addSignal.title,
    description: addSignal.description,
    inputSchema: addSignal.inputSchema,
    outputSchema: addSignal.outputSchema,
    annotations: addSignal.annotations,
  }, async () => notConfigured(addSignal.name));
});

export { handler as GET, handler as POST };
