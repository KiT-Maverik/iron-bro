import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import {
    type CreateOffer_RequestPayload,
    type CreateOffer_ResponsePayload,
    createOffer_RequestPayload,
} from '@art/contracts';
import { Offers_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const createOfferRouter = Router();

createOfferRouter.post(
    userRoute.offer.index,
    async (
        req: Request<Record<string, never>, CreateOffer_ResponsePayload, CreateOffer_RequestPayload>,
        res: Response<CreateOffer_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: createOffer_RequestPayload,
            filters: null,
            sorting: null,
            id: false,
        }).run({
            payload: req.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/offers/createOffer',
            });
        }

        try {
            const { payload } = validationResult.data;

            const [createdOffer] = await db.insert(Offers_Table).values({
                ...payload,
                createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
                validFrom: payload.validFrom ? new Date(payload.validFrom) : undefined,
                validTo: payload.validTo ? new Date(payload.validTo) : undefined,
                offerId: undefined,
            }).returning();

            if (!createdOffer) {
                return error.server('genericServer', 'routes/offers/createOffer').throw();
            }

            const responsePayload: CreateOffer_ResponsePayload = {
                ...createdOffer,
                createdAt: createdOffer.createdAt.toISOString(),
                modifiedAt: createdOffer.modifiedAt.toISOString(),
                validFrom: createdOffer.validFrom ? createdOffer.validFrom.toISOString() : null,
                validTo: createdOffer.validTo ? createdOffer.validTo.toISOString() : null,
            };

            res.status(201).json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/offers/createOffer', {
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
