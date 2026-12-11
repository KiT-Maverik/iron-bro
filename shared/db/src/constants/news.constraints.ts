/** Shared editorial bounds for concise agent-readable Iron Bro news. */
export const newsConstraints = {
    title: { minLength: 1, maxLength: 120 },
    description: { minLength: 1, maxLength: 500 },
    pageSize: 20,
    agentBatchSize: 10,
} as const;
