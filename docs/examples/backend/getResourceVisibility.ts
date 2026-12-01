/**
 * HISTORICAL ART BACKEND EXAMPLE ONLY, NOT EXECUTABLE.
 * Original file: backend/server/routes/visitor/arts/getArt.ts
 * Learning value: Conditional visibility for anonymous vs authorized owners, composed into a DB predicate. This is NOT reusable auth middleware.
 *
 * Dependencies (Art contracts, Art tables, JWT middleware, error layer) are retired.
 * Do not import, export, compile or run this code. Implement any future Iron Bro
 * endpoint using current @iron-bro/contracts/api, @iron-bro/api paths, and auth policies.
 */

/* Original source retained as reference:
import { Router, type NextFunction, type Request, type Response } from 'express';
import { and, eq, or } from 'drizzle-orm';

import { visitorRoute } from '@iron-bro/api';
import type { GetArt_ResponsePayload } from '@iron-bro/contracts';
import {
    Arts_Table,
    artLikesMetadata_Subquery,
    loggerDisplayNames_Subquery,
    stakeholders_Subquery,
} from '@iron-bro/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

import { optionalAuthenticateRequest } from '@auth/auth.middleware.js';
import type { MaybeAuthenticatedRequest } from '@auth/auth.types.js';

export const getArtRouter = Router();

type ArtIdParams = {
    artId: string;
};

getArtRouter.get(
    visitorRoute.art.getById(':artId'),
    optionalAuthenticateRequest,
    async (
        req: Request<ArtIdParams, GetArt_ResponsePayload>,
        res: Response<GetArt_ResponsePayload>,
        next: NextFunction,
    ) => {
        try {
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
                    module: 'routes/arts/getArt',
                });
            }

            const { id: artId } = validationResult.data;

            const currentUserId = (req as MaybeAuthenticatedRequest).auth?.userId;
            const visibilityCondition = currentUserId
                ? or(
                      eq(Arts_Table.published, true),
                      eq(Arts_Table.authorId, currentUserId),
                      eq(Arts_Table.ownerId, currentUserId),
                  )
                : eq(Arts_Table.published, true);

            const [existing] = await db
                .select({
                    id: Arts_Table.id,
                    authorId: Arts_Table.authorId,
                    ownerId: Arts_Table.ownerId,
                    title: Arts_Table.title,
                    description: Arts_Table.description,
                    style: Arts_Table.style,
                    tags: Arts_Table.tags,
                    previewUrl: Arts_Table.previewUrl,
                    published: Arts_Table.published,
                    createdAt: Arts_Table.createdAt,
                    createdById: Arts_Table.createdById,
                    modifiedAt: Arts_Table.modifiedAt,
                    modifiedById: Arts_Table.modifiedById,

                    ...artLikesMetadata_Subquery(Arts_Table.id, currentUserId),
                    ...loggerDisplayNames_Subquery(Arts_Table.createdById, Arts_Table.modifiedById),
                    ...stakeholders_Subquery(Arts_Table.authorId, Arts_Table.ownerId),
                })
                .from(Arts_Table)
                .where(and(eq(Arts_Table.id, artId), visibilityCondition))
                .limit(1);

            if (!existing) {
                return error.basic('notFound', 'routes/arts/getArt').throw();
            }

            const payload: GetArt_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
            };

            res.json(payload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/arts/getArt', {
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

*/
