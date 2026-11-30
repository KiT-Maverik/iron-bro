import { Router, type NextFunction, type Request, type Response } from 'express';
import { eq } from 'drizzle-orm';

import { userRoute } from '@art/api';
import { Arts_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const deleteArtRouter = Router();

type ArtIdParams = {
    artId: string;
};

deleteArtRouter.delete(
    userRoute.art.getById(':artId'),
    async (req: Request<ArtIdParams>, res: Response, next: NextFunction) => {
        const { validationResult, handleErrors } = validation({
            payload: null,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.artId,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/arts/deleteArt',
            });
        }

        try {
            const { id: artId } = validationResult.data;

            const [deletedArt] = await db.delete(Arts_Table).where(eq(Arts_Table.id, artId)).returning({
                id: Arts_Table.id,
            });

            if (!deletedArt) {
                error.basic('notFound', 'routes/arts/deleteArt').throw();
            }

            res.status(204).send();
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/arts/deleteArt', {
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
