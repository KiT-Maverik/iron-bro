import { Router, type NextFunction, type Request, type Response } from 'express';
import { eq } from 'drizzle-orm';

import { userRoute } from '@art/api';
import {
    type CreateArt_RequestPayload,
    type CreateArt_ResponsePayload,
    createArt_RequestPayload,
} from '@art/contracts';
import {
    Arts_Table,
    artLikesMetadata_Subquery,
    loggerDisplayNames_Subquery,
    stakeholders_Subquery,
} from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const createArtRouter = Router();

createArtRouter.post(
    userRoute.art.index,
    async (
        req: Request<Record<string, never>, CreateArt_ResponsePayload, CreateArt_RequestPayload>,
        res: Response<CreateArt_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: createArt_RequestPayload,
            filters: null,
            sorting: null,
            id: false,
        }).run({
            payload: req.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/arts/createArt',
            });
        }

        const { payload } = validationResult.data;

        try {
             const [createdArt] = await db.insert(Arts_Table).values({
                 ...payload,
                 createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                 modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
             }).returning({
                 id: Arts_Table.id,
             });

            if (!createdArt) {
                return error.server('genericServer', 'routes/arts/createArt').throw();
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
                .where(eq(Arts_Table.id, createdArt.id))
                .limit(1);

            if (!existing) {
                return error.server('genericServer', 'routes/arts/createArt').throw();
            }

            const responsePayload: CreateArt_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
            };

            res.status(201).json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/arts/createArt', {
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
