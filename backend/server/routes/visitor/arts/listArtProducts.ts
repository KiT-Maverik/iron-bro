import { Router, type NextFunction, type Request, type Response } from 'express';
import { eq } from 'drizzle-orm';

import { visitorRoute } from '@art/api';
import { type ListArtProducts_ResponsePayload } from '@art/contracts';
import { Products_Table, productLikesMetadata_Subquery, productSummary_Projection } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

import { optionalAuthenticateRequest } from '@auth/auth.middleware.js';
import type { MaybeAuthenticatedRequest } from '@auth/auth.types.js';

export const listArtProductsRouter = Router();

type ArtIdParams = {
    artId: string;
};

listArtProductsRouter.get(
    visitorRoute.art.product.index(':artId'),
    optionalAuthenticateRequest,
    async (req: Request<ArtIdParams>, res: Response<ListArtProducts_ResponsePayload>, next: NextFunction) => {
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
                module: 'routes/arts/listArtProducts',
            });
        }

        const { id: artId } = validationResult.data;
        const currentUserId = (req as MaybeAuthenticatedRequest).auth?.userId;

        try {
            const responsePayload: ListArtProducts_ResponsePayload = await db
                .select({
                    ...productSummary_Projection,
                    ...productLikesMetadata_Subquery(Products_Table.id, currentUserId),
                })
                .from(Products_Table)
                .where(eq(Products_Table.artId, artId))
                .orderBy(Products_Table.id);

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/arts/listArtProducts', {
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
