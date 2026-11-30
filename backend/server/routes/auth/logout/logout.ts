import { Router, type NextFunction, type Request, type Response } from 'express';

import { authRoute } from '@art/api';
import { type Logout_ResponsePayload, logout_ResponsePayload } from '@art/contracts';

import { clearRefreshTokenCookie, readRefreshTokenCookie } from '@auth/cookie.service.js';
import { logoutUserSession } from '@auth/auth.service.js';

import { error } from '@services';

export const logoutRouter = Router();

logoutRouter.post(
    authRoute.logout,
    async (request: Request, response: Response<Logout_ResponsePayload>, next: NextFunction) => {
        try {
            await logoutUserSession(readRefreshTokenCookie(request));
            clearRefreshTokenCookie(response);
            response.json(logout_ResponsePayload.parse({ success: true }));
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/auth/logout').send(next);
        }
    },
);
