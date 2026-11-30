import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { visitorRoute } from '@art/api';
import { type GetUser_ResponsePayload } from '@art/contracts';
import { Users_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const getUserRouter = Router();

type UserIdParams = {
    userId: string;
};

getUserRouter.get(
    visitorRoute.user.getById(':userId'),
    async (
        req: Request<UserIdParams, GetUser_ResponsePayload>,
        res: Response<GetUser_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: null,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.userId,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/users/getUser',
            });
        }

        try {
            const { id: userId } = validationResult.data;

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
                .where(eq(Users_Table.id, userId))
                .limit(1);

             if (!existing) {
                error.basic('notFound', 'routes/users/getUser').throw();
            }

            const responsePayload: GetUser_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/users/getUser', {
                stage: 'data-fetching',
                details: {
                    errorName: (caughtError as Error)?.name,
                    errorMessage: (caughtError as Error)?.message,
                    errorCode: (caughtError as any)?.code,
                },
            }).send(next);
        }
    },
);
