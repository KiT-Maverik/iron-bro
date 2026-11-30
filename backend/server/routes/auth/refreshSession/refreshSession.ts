import { Router, type NextFunction, type Request, type Response } from 'express';

import { authRoute } from '@art/api';
import { type RefreshSession_ResponsePayload, refreshSession_ResponsePayload } from '@art/contracts';

import { readRefreshTokenCookie, writeRefreshTokenCookie } from '@auth/cookie.service.js';
import { refreshUserSession } from '@auth/auth.service.js';

import { error } from '@services';

export const refreshSessionRouter = Router();

refreshSessionRouter.post(
    authRoute.refreshSession,
    async (request: Request, response: Response<RefreshSession_ResponsePayload>, next: NextFunction) => {
        try {
            const refreshToken = readRefreshTokenCookie(request);

            if (!refreshToken) {
                return error.basic('unauthorized', 'routes/auth/refreshSession').throw();
            }

            const result = await refreshUserSession(refreshToken);
            writeRefreshTokenCookie(response, result.refreshToken);
            response.json(
                refreshSession_ResponsePayload.parse({
                    accessToken: result.accessToken,
                }),
            );
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/auth/refreshSession').send(next);
        }
    },
);
