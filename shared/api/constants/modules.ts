/** Shared HTTP prefixes; only active Iron Bro modules belong here. */
export const apiModule = {
    visitor: '/api/visitor/',
    user: '/api/user/',
} as const;

export type ApiModule = keyof typeof apiModule;
