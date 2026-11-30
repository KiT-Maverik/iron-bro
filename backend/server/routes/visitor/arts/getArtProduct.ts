import { Router, type NextFunction, type Request, type Response } from 'express';
import { eq } from 'drizzle-orm';

import { visitorRoute } from '@art/api';
import { type GetArtProduct_ResponsePayload } from '@art/contracts';
import { Products_Table, productLikesMetadata_Subquery, productSummary_Projection } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

import { optionalAuthenticateRequest } from '@auth/auth.middleware.js';
import type { MaybeAuthenticatedRequest } from '@auth/auth.types.js';

export const getArtProductRouter = Router();

type ProductIdParams = {
    productId: string;
};

getArtProductRouter.get(
    visitorRoute.art.product.getById(':productId'),
    optionalAuthenticateRequest,
    async (
        req: Request<ProductIdParams, GetArtProduct_ResponsePayload>,
        res: Response<GetArtProduct_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: null,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.productId,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/arts/getArtProduct',
            });
        }

        try {
            const { id: productId } = validationResult.data;
            const currentUserId = (req as MaybeAuthenticatedRequest).auth?.userId;

            const [existing] = await db
                .select({
                    ...productSummary_Projection,
                    ...productLikesMetadata_Subquery(Products_Table.id, currentUserId),
                })
                .from(Products_Table)
                .where(eq(Products_Table.id, productId))
                .limit(1);

            if (!existing) {
                return error.basic('notFound', 'routes/arts/getArtProduct').throw();
            }

            const responsePayload: GetArtProduct_ResponsePayload = existing;

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/arts/getArtProduct', {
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
