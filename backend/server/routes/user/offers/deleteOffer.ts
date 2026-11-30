import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { Offers_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const deleteOfferRouter = Router();

type OfferIdParams = {
    offerId: string;
};

deleteOfferRouter.delete(
    userRoute.offer.getById(':offerId'),
    async (req: Request<OfferIdParams>, res: Response, next: NextFunction) => {
        const { validationResult, handleErrors } = validation({
            payload: null,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.offerId,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/offers/deleteOffer',
            });
        }

        try {
            const { id: offerId } = validationResult.data;

            const [deletedOffer] = await db
                .delete(Offers_Table)
                .where(eq(Offers_Table.offerId, offerId))
                .returning({ offerId: Offers_Table.offerId });

            if (!deletedOffer) {
                error.basic('notFound', 'routes/offers/deleteOffer').throw();
            }

            res.status(204).send();
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/offers/deleteOffer', {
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
