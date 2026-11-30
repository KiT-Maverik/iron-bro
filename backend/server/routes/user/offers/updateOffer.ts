import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import {
    type UpdateOffer_RequestPayload,
    type UpdateOffer_ResponsePayload,
    updateOffer_RequestPayload,
} from '@art/contracts';
import { Offers_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const updateOfferRouter = Router();

type OfferIdParams = {
    offerId: string;
};

updateOfferRouter.put(
    userRoute.offer.getById(':offerId'),
    async (
        req: Request<OfferIdParams, UpdateOffer_ResponsePayload, UpdateOffer_RequestPayload>,
        res: Response<UpdateOffer_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: updateOffer_RequestPayload,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.offerId,
            payload: req.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/offers/updateOffer',
            });
        }

        try {
            const { id: offerId, payload } = validationResult.data;

            const [updatedOffer] = await db
                .update(Offers_Table)
                .set({
                    ...payload,
                    createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                    modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
                    validFrom: payload.validFrom ? new Date(payload.validFrom) : undefined,
                    validTo: payload.validTo ? new Date(payload.validTo) : undefined,
                    offerId: undefined,
                })
                .where(eq(Offers_Table.offerId, offerId))
                .returning();

            if (!updatedOffer) {
                error.basic('notFound', 'routes/offers/updateOffer').throw();
            }

            const responsePayload: UpdateOffer_ResponsePayload = {
                ...updatedOffer,
                createdAt: updatedOffer.createdAt.toISOString(),
                modifiedAt: updatedOffer.modifiedAt.toISOString(),
                validFrom: updatedOffer.validFrom ? updatedOffer.validFrom.toISOString() : null,
                validTo: updatedOffer.validTo ? updatedOffer.validTo.toISOString() : null,
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/offers/updateOffer', {
                stage: 'data-update',
                details: {
                    errorName: (caughtError as Error)?.name,
                    errorMessage: (caughtError as Error)?.message,
                    errorCode: (caughtError as any)?.code,
                },
            }).send(next);
        }
    },
);
