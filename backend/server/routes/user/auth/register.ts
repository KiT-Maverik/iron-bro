import { Router, type NextFunction, type Request, type Response } from 'express';

import { authRoute } from '@art/api';
import {
    type Register_RequestPayload,
    type Register_ResponsePayload,
    register_RequestPayload,
    register_ResponsePayload,
} from '@art/contracts';

import { writeRefreshTokenCookie } from '@auth/cookie.service.js';
import { registerUser } from '@auth/auth.service.js';

import { error, validation } from '@services';

export const registerRouter = Router();

registerRouter.post(
    authRoute.register,
    async (
        request: Request<Record<string, never>, Register_ResponsePayload, Register_RequestPayload>,
        response: Response<Register_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: register_RequestPayload,
            filters: null,
            sorting: null,
            id: false,
        }).run({
            payload: request.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/auth/register',
            });
        }

        try {
            const { payload } = validationResult.data;
            const result = await registerUser(payload);
            writeRefreshTokenCookie(response, result.refreshToken);
            response.status(201).json(
                register_ResponsePayload.parse({
                    accessToken: result.accessToken,
                    user: result.user,
                }),
            );
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/auth/register').send(next);
        }
    },
);
