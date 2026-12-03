/** Backend/server business HTTP routes; Next.js exposes only its MCP protocol endpoint. */
export const mcpApiBase = '/api/mcp' as const;

export const mcpApiRoutes = {
    getReviewProfiles: `${mcpApiBase}/review-profiles`,
    saveReviewProfile: `${mcpApiBase}/review-profiles/save`,
    getSets: `${mcpApiBase}/sets`,
    getSignals: `${mcpApiBase}/signals`,
    getSignalsPremium: `${mcpApiBase}/signals/premium`,
    report: `${mcpApiBase}/report`,
    addSignal: `${mcpApiBase}/proposals`,
    getReporterProfile: `${mcpApiBase}/reporter-profile`,
    createReporterProfile: `${mcpApiBase}/reporter-profile/create`,
} as const;
