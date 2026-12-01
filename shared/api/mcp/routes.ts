/** Backend/server HTTP routes, not Next.js App Router URLs. */
export const mcpApiRoutes = {
  getSignals: '/api/mcp/signals',
  getSignalsPremium: '/api/mcp/signals/premium',
  report: '/api/mcp/report',
  addSignal: '/api/mcp/proposals',
} as const;
