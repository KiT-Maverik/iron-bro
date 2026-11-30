import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import {
    type UpdateProposition_RequestPayload,
    type UpdateProposition_ResponsePayload,
    updateProposition_RequestPayload,
} from '@art/contracts';
import { Propositions_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const updatePropositionRouter = Router();

type PropositionIdParams = {
    propositionId: string;
};

updatePropositionRouter.put(
    userRoute.proposition.getById(':propositionId'),
    async (
        req: Request<PropositionIdParams, UpdateProposition_ResponsePayload, UpdateProposition_RequestPayload>,
        res: Response<UpdateProposition_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: updateProposition_RequestPayload,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.propositionId,
            payload: req.body,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/propositions/updateProposition',
            });
        }

        try {
            const { id: propositionId, payload } = validationResult.data;

              const [updatedProposition] = await db
                 .update(Propositions_Table)
                 .set({
                     ...payload as typeof Propositions_Table.$inferInsert,
                     createdAt: (payload as any).createdAt ? new Date((payload as any).createdAt) : undefined,
                     modifiedAt: (payload as any).modifiedAt ? new Date((payload as any).modifiedAt) : undefined,
                 })
                 .where(eq(Propositions_Table.id, propositionId))
                 .returning();

            if (!updatedProposition) {
                error.basic('notFound', 'routes/propositions/updateProposition').throw();
            }

            const responsePayload: UpdateProposition_ResponsePayload = {
                ...updatedProposition,
                createdAt: updatedProposition.createdAt.toISOString(),
                modifiedAt: updatedProposition.modifiedAt.toISOString(),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/updateProposition', {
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
