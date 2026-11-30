import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { Propositions_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const deletePropositionRouter = Router();

type PropositionIdParams = {
    propositionId: string;
};

deletePropositionRouter.delete(
    userRoute.proposition.getById(':propositionId'),
    async (req: Request<PropositionIdParams>, res: Response, next: NextFunction) => {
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
                module: 'routes/propositions/deleteProposition',
            });
        }

        try {
            const { id: propositionId } = validationResult.data;

            const [deletedProposition] = await db
                .delete(Propositions_Table)
                .where(eq(Propositions_Table.id, propositionId))
                .returning({ id: Propositions_Table.id });

            if (!deletedProposition) {
                error.basic('notFound', 'routes/propositions/deleteProposition').throw();
            }

            res.status(204).send();
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/deleteProposition', {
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
