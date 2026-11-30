import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { type GetProposition_ResponsePayload } from '@art/contracts';
import { Propositions_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const getPropositionRouter = Router();

type PropositionIdParams = {
    propositionId: string;
};

getPropositionRouter.get(
    userRoute.proposition.getById(':propositionId'),
    async (
        req: Request<PropositionIdParams, GetProposition_ResponsePayload>,
        res: Response<GetProposition_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult, handleErrors } = validation({
            payload: null,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.propositionId,
        });

        if (!validationResult.success) {
            return handleErrors(next, {
                module: 'routes/propositions/getProposition',
            });
        }

        try {
            const { id: propositionId } = validationResult.data;

            const [existing] = await db
                .select()
                .from(Propositions_Table)
                .where(eq(Propositions_Table.id, propositionId))
                .limit(1);

             if (!existing) {
                error.basic('notFound', 'routes/propositions/getProposition').throw();
            }

            const responsePayload: GetProposition_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/getProposition', {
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
