import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import {
    type CreateUser_RequestPayload,
    type CreateUser_ResponsePayload,
    createUser_RequestPayload,
} from '@art/contracts';
import { Users_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const createUserRouter = Router();

createUserRouter.post(
    userRoute.user.index,
    async (
        req: Request<Record<string, never>, CreateUser_ResponsePayload, CreateUser_RequestPayload>,
        res: Response<CreateUser_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: createUser_RequestPayload,
            filters: null,
            sorting: null,
            id: false,
        }).run({
            payload: req.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/users/createUser',
            });
        }

        try {
            const { payload } = validationResult.data;

             const [createdUser] = await db
                 .insert(Users_Table)
                 .values({
                     ...payload,
                     createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                     modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
                     createdById: payload.createdById ?? crypto.randomUUID(),
                     modifiedById: payload.modifiedById ?? payload.createdById ?? crypto.randomUUID(),
                 })
                 .returning({ id: Users_Table.id });

            if (!createdUser) {
                return error.server('genericServer', 'routes/users/createUser').throw();
            }

            const [existing] = await db
                .select({
                    id: Users_Table.id,
                    displayName: Users_Table.displayName,
                    bio: Users_Table.bio,
                    avatar: Users_Table.avatar,
                    coverImage: Users_Table.coverImage,
                    createdAt: Users_Table.createdAt,
                    createdById: Users_Table.createdById,
                    modifiedAt: Users_Table.modifiedAt,
                    modifiedById: Users_Table.modifiedById,
                })
                .from(Users_Table)
                .where(eq(Users_Table.id, createdUser.id))
                .limit(1);

             if (!existing) {
                return error.server('genericServer', 'routes/users/createUser').throw();
            }

            const responsePayload: CreateUser_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
            };

            res.status(201).json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/users/createUser', {
                stage: 'data-insertion',
                details: {
                    errorName: (caughtError as Error)?.name,
                    errorMessage: (caughtError as Error)?.message,
                    errorCode: (caughtError as any)?.code,
                },
            }).send(next);
        }
    },
);
