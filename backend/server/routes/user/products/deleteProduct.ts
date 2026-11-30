import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { Products_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const deleteProductRouter = Router();

type ProductIdParams = {
    productId: string;
};

deleteProductRouter.delete(
    userRoute.product.getById(':productId'),
    async (req: Request<ProductIdParams>, res: Response, next: NextFunction) => {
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
                module: 'routes/products/deleteProduct',
            });
        }

        try {
            const { id: productId } = validationResult.data;

            const [deletedProduct] = await db
                .delete(Products_Table)
                .where(eq(Products_Table.id, productId))
                .returning({ id: Products_Table.id });

            if (!deletedProduct) {
                error.basic('notFound', 'routes/products/deleteProduct').throw();
            }

            res.status(204).send();
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/products/deleteProduct', {
                stage: 'data-deletion',
                details: {
                    errorName: (caughtError as Error)?.name,
                    errorMessage: (caughtError as Error)?.message,
                    errorCode: (caughtError as any)?.code,
                },
            }).send(next);
        }
    },
);
