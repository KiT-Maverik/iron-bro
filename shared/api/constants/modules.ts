/** Shared HTTP prefixes; only active Iron Bro modules belong here. */
export const apiModule = {
    visitor: '/api/visitor/',
} as const;

export type ApiModule = keyof typeof apiModule;
