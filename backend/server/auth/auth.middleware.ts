import type { NextFunction, Request, Response } from 'express';

import { error } from '@services';

import type { AuthenticatedRequest, MaybeAuthenticatedRequest } from '@auth/auth.types.js';
import { verifyAccessToken } from '@auth/token.service.js';

const getBearerToken = (request: Request, required: boolean): string | null => {
    const authorizationHeader = request.header('authorization');

    if (!authorizationHeader) {
        if (!required) {
            return null;
        }

        return error.basic('unauthorized', 'auth/auth.middleware').throw();
    }

    const [scheme, token] = authorizationHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return error.basic('unauthorized', 'auth/auth.middleware').throw();
    }

    return token;
};

const assignAuthContext = async (request: Request, token: string): Promise<void> => {
    const verifiedToken = await verifyAccessToken(token);

    (request as MaybeAuthenticatedRequest).auth = {
        sessionId: verifiedToken.sessionId,
        userId: verifiedToken.userId,
    };
};

export const authenticateRequest = async (request: Request, _response: Response, next: NextFunction): Promise<void> => {
    try {
        const token = getBearerToken(request, true);
        await assignAuthContext(request, token as string);
        next();
    } catch (error) {
        next(error);
    }
};

export const optionalAuthenticateRequest = async (
    request: Request,
    _response: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const token = getBearerToken(request, false);

        if (!token) {
            next();
            return;
        }

        await assignAuthContext(request, token);
        next();
    } catch (error) {
        next(error);
    }
};
