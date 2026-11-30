import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import {
    type CreateProduct_RequestPayload,
    type CreateProduct_ResponsePayload,
    createProduct_RequestPayload,
} from '@art/contracts';
import { Products_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const createProductRouter = Router();

createProductRouter.post(
    userRoute.product.index,
    async (
        req: Request<Record<string, never>, CreateProduct_ResponsePayload, CreateProduct_RequestPayload>,
        res: Response<CreateProduct_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: createProduct_RequestPayload,
            filters: null,
            sorting: null,
            id: false,
        }).run({
            payload: req.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/products/createProduct',
            });
        }

        try {
            const { payload } = validationResult.data;

             const [createdProduct] = await db.insert(Products_Table).values({
                 ...payload,
                 createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                 modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
             }).returning();

            if (!createdProduct) {
                return error.server('genericServer', 'routes/products/createProduct').throw();
            }

            const responsePayload: CreateProduct_ResponsePayload = {
                ...createdProduct,
                createdAt: createdProduct.createdAt.toISOString(),
                modifiedAt: createdProduct.modifiedAt.toISOString(),
            };

            res.status(201).json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/products/createProduct', {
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
