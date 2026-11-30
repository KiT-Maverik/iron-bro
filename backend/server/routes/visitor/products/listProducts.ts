import { Router, type NextFunction, type Request, type Response } from 'express';
import { asc } from 'drizzle-orm';

import { visitorRoute } from '@art/api';
import { type ListProducts_ResponsePayload } from '@art/contracts';
import { Products_Table, productLikesMetadata_Subquery, productSummary_Projection } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error } from '@services';

import { optionalAuthenticateRequest } from '@auth/auth.middleware.js';
import type { MaybeAuthenticatedRequest } from '@auth/auth.types.js';

export const listProductsRouter = Router();

listProductsRouter.get(
    visitorRoute.product.index,
    optionalAuthenticateRequest,
    async (req: Request, res: Response<ListProducts_ResponsePayload>, next: NextFunction) => {
        try {
            const currentUserId = (req as MaybeAuthenticatedRequest).auth?.userId;
            const responsePayload: ListProducts_ResponsePayload = await db
                .select({
                    ...productSummary_Projection,
                    ...productLikesMetadata_Subquery(Products_Table.id, currentUserId),
                })
                .from(Products_Table)
                .orderBy(asc(Products_Table.id));

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/products/listProducts').send(next);
        }
    },
);
