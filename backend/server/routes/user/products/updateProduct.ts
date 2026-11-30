import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import {
    type UpdateProduct_RequestPayload,
    type UpdateProduct_ResponsePayload,
    updateProduct_RequestPayload,
} from '@art/contracts';
import { Products_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const updateProductRouter = Router();

type ProductIdParams = {
    productId: string;
};

updateProductRouter.put(
    userRoute.product.getById(':productId'),
    async (
        req: Request<ProductIdParams, UpdateProduct_ResponsePayload, UpdateProduct_RequestPayload>,
        res: Response<UpdateProduct_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: updateProduct_RequestPayload,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.productId,
            payload: req.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/products/updateProduct',
            });
        }

        try {
            const { id: productId, payload } = validationResult.data;

             const [updatedProduct] = await db
                 .update(Products_Table)
                 .set({
                     ...payload,
                     createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                     modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
                 })
                 .where(eq(Products_Table.id, productId))
                 .returning();

            if (!updatedProduct) {
                error.basic('notFound', 'routes/products/updateProduct').throw();
            }

            const responsePayload: UpdateProduct_ResponsePayload = {
                ...updatedProduct,
                createdAt: updatedProduct.createdAt.toISOString(),
                modifiedAt: updatedProduct.modifiedAt.toISOString(),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/products/updateProduct', {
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
