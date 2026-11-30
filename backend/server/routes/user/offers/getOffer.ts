import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { type GetOffer_ResponsePayload } from '@art/contracts';
import { Offers_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const getOfferRouter = Router();

type OfferIdParams = {
    offerId: string;
};

getOfferRouter.get(
    userRoute.offer.getById(':offerId'),
    async (
        req: Request<OfferIdParams, GetOffer_ResponsePayload>,
        res: Response<GetOffer_ResponsePayload>,
        next: NextFunction,
    ) => {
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
                module: 'routes/offers/getOffer',
            });
        }

        try {
            const { id: offerId } = validationResult.data;

            const [existing] = await db.select().from(Offers_Table).where(eq(Offers_Table.offerId, offerId)).limit(1);

             if (!existing) {
                error.basic('notFound', 'routes/offers/getOffer').throw();
            }

            const responsePayload: GetOffer_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
                validFrom: existing.validFrom ? existing.validFrom.toISOString() : null,
                validTo: existing.validTo ? existing.validTo.toISOString() : null,
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/offers/getOffer', {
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
