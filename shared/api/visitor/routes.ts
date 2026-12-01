/** Public UI HTTP routes, separate from MCP policy/transport. */
export const visitorSignalsRoutes = {
  list: '/api/visitor/signals',
  get: (id: string) => `/api/visitor/signals/${encodeURIComponent(id)}`,
} as const;
