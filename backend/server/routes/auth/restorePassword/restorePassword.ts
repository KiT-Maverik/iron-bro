import { Router, type NextFunction, type Request, type Response } from 'express';

import { authRoute } from '@art/api';
import {
    type RestorePassword_RequestPayload,
    type RestorePassword_ResponsePayload,
    restorePassword_RequestPayload,
    restorePassword_ResponsePayload,
} from '@art/contracts';

import { error, validation } from '@services';

export const restorePasswordRouter = Router();

restorePasswordRouter.post(
    authRoute.restorePassword,
    async (
        request: Request<Record<string, never>, RestorePassword_ResponsePayload, RestorePassword_RequestPayload>,
        response: Response<RestorePassword_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: restorePassword_RequestPayload,
            filters: null,
            sorting: null,
            id: false,
        }).run({
            payload: request.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/auth/restorePassword',
            });
        }

        try {
            const { payload } = validationResult.data;

            // TODO: Implement password reset logic
            // 1. Check if user with this email exists
            // 2. Generate password reset token
            // 3. Save token to database with expiration time
            // 4. Send email with reset link
            // For now, just send a success response

            response.json(
                restorePassword_ResponsePayload.parse({
                    message: 'If an account exists with this email, you will receive password reset instructions.',
                    email: payload.email,
                }),
            );
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/auth/restorePassword').send(next);
        }
    },
);
