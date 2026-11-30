import { Router, type NextFunction, type Response } from 'express';

import { authRoute } from '@art/api';
import { type GetCurrentUser_ResponsePayload, getCurrentUser_ResponsePayload } from '@art/contracts';

import { authenticateRequest } from '@auth/auth.middleware.js';
import type { AuthenticatedRequest } from '@auth/auth.types.js';
import { getCurrentUserById } from '@auth/auth.service.js';

import { error } from '@services';

export const getCurrentUserRouter = Router();

getCurrentUserRouter.get(
    authRoute.me,
    authenticateRequest,
    async (request, response: Response<GetCurrentUser_ResponsePayload>, next: NextFunction) => {
        try {
            const authenticatedRequest = request as AuthenticatedRequest;
            const currentUser = await getCurrentUserById(authenticatedRequest.auth.userId);
            response.json(getCurrentUser_ResponsePayload.parse(currentUser));
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/auth/getCurrentUser').send(next);
        }
    },
);
