/** Backend/server business HTTP routes; Next.js exposes only its MCP protocol endpoint. */
export const mcpApiBase = '/api/mcp' as const;

export const mcpApiRoutes = {
    createReviewCiToken: `${mcpApiBase}/reviews/ci-token`,
    revokeReviewCiToken: `${mcpApiBase}/reviews/ci-token/revoke`,
    getPrivateSets: `${mcpApiBase}/private-sets`,
    savePrivateSet: `${mcpApiBase}/private-sets/save`,
    deletePrivateSet: `${mcpApiBase}/private-sets/delete`,
    createWebLoginCode: `${mcpApiBase}/web-login-code`,
    getSampledSignals: `${mcpApiBase}/reviews/sampled`,
    getReviewSignals: `${mcpApiBase}/reviews/signals`,
    getReviewSession: `${mcpApiBase}/reviews/status`,
    completeReviewSession: `${mcpApiBase}/reviews/complete`,
    getThresholds: `${mcpApiBase}/thresholds`,
    setThresholds: `${mcpApiBase}/thresholds/save`,
    getReviewProfiles: `${mcpApiBase}/review-profiles`,
    saveReviewProfile: `${mcpApiBase}/review-profiles/save`,
    getSets: `${mcpApiBase}/sets`,
    getSignals: `${mcpApiBase}/signals`,
    getSignalsPremium: `${mcpApiBase}/signals/premium`,
    report: `${mcpApiBase}/report`,
    addSignal: `${mcpApiBase}/proposals`,
    proposeSignalPublication: `${mcpApiBase}/proposals/publications`,
    submitFeedback: `${mcpApiBase}/platform-feedback`,
    getReporterProfile: `${mcpApiBase}/reporter-profile`,
    createReporterProfile: `${mcpApiBase}/reporter-profile/create`,
} as const;
