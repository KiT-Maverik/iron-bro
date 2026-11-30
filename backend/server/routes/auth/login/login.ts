import { Router, type NextFunction, type Request, type Response } from 'express';

import { authRoute } from '@art/api';
import {
    type Login_RequestPayload,
    type Login_ResponsePayload,
    login_RequestPayload,
    login_ResponsePayload,
} from '@art/contracts';

import { writeRefreshTokenCookie } from '@auth/cookie.service.js';
import { loginUser } from '@auth/auth.service.js';

import { error, validation } from '@services';
import { authenticateRequest } from '@auth/auth.middleware.js';

export const loginRouter = Router();

loginRouter.post(
    authRoute.login,
    async (
        request: Request<Record<string, never>, Login_ResponsePayload, Login_RequestPayload>,
        response: Response<Login_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: login_RequestPayload,
            filters: null,
            sorting: null,
            id: false,
        }).run({
            payload: request.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/auth/login',
            });
        }

        try {
            const { payload } = validationResult.data;
            const result = await loginUser(payload);
            writeRefreshTokenCookie(response, result.refreshToken);
            response.json(
                login_ResponsePayload.parse({
                    accessToken: result.accessToken,
                    user: result.user,
                }),
            );
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/auth/login').send(next);
        }
    },
);
