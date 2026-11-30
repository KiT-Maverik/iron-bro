import { Router, type NextFunction, type Request, type Response } from 'express';
import { eq } from 'drizzle-orm';

import { userRoute } from '@art/api';
import {
    type UpdateArt_RequestPayload,
    type UpdateArt_ResponsePayload,
    updateArt_RequestPayload,
} from '@art/contracts';
import {
    Arts_Table,
    artLikesMetadata_Subquery,
    loggerDisplayNames_Subquery,
    stakeholders_Subquery,
} from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const updateArtRouter = Router();

type ArtIdParams = {
    artId: string;
};

updateArtRouter.put(
    userRoute.art.getById(':artId'),
    async (
        req: Request<ArtIdParams, UpdateArt_ResponsePayload, UpdateArt_RequestPayload>,
        res: Response<UpdateArt_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: updateArt_RequestPayload,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.artId,
            payload: req.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/arts/updateArt',
            });
        }

        try {
            const { id: artId, payload } = validationResult.data;

            const [updatedArt] = await db.update(Arts_Table).set({
                 ...payload,
                 createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                 modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
             }).where(eq(Arts_Table.id, artId)).returning({
                 id: Arts_Table.id,
             });

            if (!updatedArt) {
                error.basic('notFound', 'routes/arts/updateArt').throw();
            }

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

                    ...artLikesMetadata_Subquery(Arts_Table.id),
                    ...loggerDisplayNames_Subquery(Arts_Table.createdById, Arts_Table.modifiedById),
                    ...stakeholders_Subquery(Arts_Table.authorId, Arts_Table.ownerId),
                })
                .from(Arts_Table)
                .where(eq(Arts_Table.id, updatedArt.id))
                .limit(1);

            if (!existing) {
                return error.server('genericServer', 'routes/arts/updateArt').throw();
            }

            const responsePayload: UpdateArt_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/arts/updateArt', {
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
