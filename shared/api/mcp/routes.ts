/** Backend/server business HTTP routes; Next.js exposes only its MCP protocol endpoint. */
export const mcpApiBase = '/api/mcp' as const;

export const mcpApiRoutes = {
    getSignals: `${mcpApiBase}/signals`,
    getSignalsPremium: `${mcpApiBase}/signals/premium`,
    report: `${mcpApiBase}/report`,
    addSignal: `${mcpApiBase}/proposals`,
} as const;
