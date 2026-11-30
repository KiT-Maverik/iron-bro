import { asc } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { visitorRoute } from '@art/api';
import { type ListUsers_ResponsePayload } from '@art/contracts';
import { Users_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error } from '@services';

export const listUsersRouter = Router();

listUsersRouter.get(
    visitorRoute.user.index,
    async (_req: Request, res: Response<ListUsers_ResponsePayload>, next: NextFunction) => {
        try {
            const users = await db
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
                .orderBy(asc(Users_Table.id));

            const responsePayload: ListUsers_ResponsePayload = users.map((user) => ({
                ...user,
                createdAt: user.createdAt.toISOString(),
                modifiedAt: user.modifiedAt.toISOString(),
            }));

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/users/listUsers').send(next);
        }
    },
);
