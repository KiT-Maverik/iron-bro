import { Router, type NextFunction, type Request, type Response } from 'express';

import { and, eq } from 'drizzle-orm';

import { visitorRoute } from '@art/api';

import {
    listArts_FilterableFields,
    listArts_Filters,
    listArts_SortableFields,
    listArts_Sorting,
    paginator,
    type ListArts_ResponsePayload,
} from '@art/contracts';

import {
    Arts_Table,
    artLikesMetadata_Subquery,
    artSummary_Projection,
    createOrderByClause,
    createWhereClauseFromFilters,
    entitiesQty_Projection,
} from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

import { optionalAuthenticateRequest } from '@auth/auth.middleware.js';

import type { MaybeAuthenticatedRequest } from '@auth/auth.types.js';

export const listArtsRouter = Router();

listArtsRouter.get(
    visitorRoute.art.index,
    optionalAuthenticateRequest,
    async (req: Request, res: Response<ListArts_ResponsePayload>, next: NextFunction) => {
        const { limit, offset } = paginator.createClause(req.query);

        const { validationResult, handleErrors } = validation({
            payload: null,
            filters: listArts_Filters,
            sorting: listArts_Sorting,
            id: false,
        }).run({
            filters: req.query,
            sorting: req.query,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/arts/listArts',
                filterableFields: listArts_FilterableFields.string,
                sortableFields: listArts_SortableFields,
            });
        }

        const currentUserId = (req as MaybeAuthenticatedRequest).auth?.userId;

        const likesMetadata = artLikesMetadata_Subquery(Arts_Table.id, currentUserId);

        const whereClause = and(
            eq(Arts_Table.published, true),
            createWhereClauseFromFilters(validationResult.data.filters, {
                ownerId: Arts_Table.ownerId,
            }),
        );

        const { orderByClause } = createOrderByClause(
            validationResult.data.sorting,
            {
                likesCount: likesMetadata.likesCount,

                ownerId: Arts_Table.ownerId,

                title: Arts_Table.title,
            },
            Arts_Table.id,
        );

        try {
            const content = await db
                .select({
                    ...artSummary_Projection,
                    ...likesMetadata,

                    ...entitiesQty_Projection,
                })
                .from(Arts_Table)
                .where(whereClause)
                .orderBy(...orderByClause)
                .limit(limit)
                .offset(offset);

            const responsePayload: ListArts_ResponsePayload = {
                content,
                limit,
                offset,
                total: paginator.resolveTotal(content),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/arts/listArts', {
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
