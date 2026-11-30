import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { visitorRoute } from '@art/api';
import { type GetProduct_ResponsePayload } from '@art/contracts';
import { Products_Table, productLikesMetadata_Subquery } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

import { optionalAuthenticateRequest } from '@auth/auth.middleware.js';
import type { MaybeAuthenticatedRequest } from '@auth/auth.types.js';

export const getProductRouter = Router();

type ProductIdParams = {
    productId: string;
};

getProductRouter.get(
    visitorRoute.product.getById(':productId'),
    optionalAuthenticateRequest,
    async (
        req: Request<ProductIdParams, GetProduct_ResponsePayload>,
        res: Response<GetProduct_ResponsePayload>,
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
                module: 'routes/products/getProduct',
            });
        }

        try {
            const { id: productId } = validationResult.data;
            const currentUserId = (req as MaybeAuthenticatedRequest).auth?.userId;

            const [existing] = await db
                .select({
                    id: Products_Table.id,
                    artId: Products_Table.artId,
                    title: Products_Table.title,
                    description: Products_Table.description,
                    productType: Products_Table.productType,
                    createdAt: Products_Table.createdAt,
                    createdById: Products_Table.createdById,
                    modifiedAt: Products_Table.modifiedAt,
                    modifiedById: Products_Table.modifiedById,
                    ...productLikesMetadata_Subquery(Products_Table.id, currentUserId),
                })
                .from(Products_Table)
                .where(eq(Products_Table.id, productId))
                .limit(1);

            if (!existing) {
                return error.basic('notFound', 'routes/products/getProduct').throw();
            }

            const responsePayload: GetProduct_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/products/getProduct', {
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
