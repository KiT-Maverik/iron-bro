import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { Users_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const deleteUserRouter = Router();

type UserIdParams = {
    userId: string;
};

deleteUserRouter.delete(
    userRoute.user.getById(':userId'),
    async (req: Request<UserIdParams>, res: Response, next: NextFunction) => {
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
                module: 'routes/users/deleteUser',
            });
        }

        try {
            const { id: userId } = validationResult.data;

            const [deletedUser] = await db
                .delete(Users_Table)
                .where(eq(Users_Table.id, userId))
                .returning({ id: Users_Table.id });

            if (!deletedUser) {
                error.basic('notFound', 'routes/users/deleteUser').throw();
            }

            res.status(204).send();
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/users/deleteUser', {
                stage: 'data-deletion',
                details: {
                    errorName: (caughtError as Error)?.name,
                    errorMessage: (caughtError as Error)?.message,
                    errorCode: (caughtError as any)?.code,
                },
            }).send(next);
        }
    },
);
