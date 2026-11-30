import type { Request } from 'express';

export type AuthContext = {
    sessionId: string;
    userId: string;
};

export type AuthenticatedRequest = Request & {
    auth: AuthContext;
};

export type MaybeAuthenticatedRequest = Request & {
    auth?: AuthContext;
};
