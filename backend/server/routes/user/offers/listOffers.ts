import { Router, type NextFunction, type Request, type Response } from 'express';
import { asc } from 'drizzle-orm';

import { userRoute } from '@art/api';
import { type ListOffers_ResponsePayload } from '@art/contracts';
import { Offers_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error } from '@services';

export const listOffersRouter = Router();

listOffersRouter.get(
    userRoute.offer.index,
    async (_req: Request, res: Response<ListOffers_ResponsePayload>, next: NextFunction) => {
        try {
            const offers = await db
                .select()
                .from(Offers_Table)
                .orderBy(asc(Offers_Table.offerId));

            const responsePayload: ListOffers_ResponsePayload = offers.map((offer) => ({
                ...offer,
                createdAt: offer.createdAt.toISOString(),
                modifiedAt: offer.modifiedAt.toISOString(),
                validFrom: offer.validFrom ? offer.validFrom.toISOString() : null,
                validTo: offer.validTo ? offer.validTo.toISOString() : null,
            }));

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/offers/listOffers').send(next);
        }
    },
);
