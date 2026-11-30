import { asc, eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { type ListPropositionNotes_ResponsePayload } from '@art/contracts';
import { PropositionNotes_Table, Propositions_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const listPropositionNotesRouter = Router();

type PropositionIdParams = {
    propositionId: string;
};

listPropositionNotesRouter.get(
    userRoute.proposition.note.index(':propositionId'),
    async (
        req: Request<PropositionIdParams>,
        res: Response<ListPropositionNotes_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult } = validation({
            payload: null,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.propositionId,
        });

        if (!validationResult.success) {
            if (validationResult.code === 'invalidId') {
                error.basic('invalidId', 'routes/propositions/notes/listPropositionNotes').send(next);
                return;
            }

            error.server('genericServer', 'routes/propositions/notes/listPropositionNotes').send(next);
            return;
        }

        try {
            const { id: propositionId } = validationResult.data;

            const [existingProposition] = await db
                .select({ id: Propositions_Table.id })
                .from(Propositions_Table)
                .where(eq(Propositions_Table.id, propositionId))
                .limit(1);

            if (!existingProposition) {
                error.basic('notFound', 'routes/propositions/notes/listPropositionNotes').throw();
            }

             const notes = await db
                .select()
                .from(PropositionNotes_Table)
                .where(eq(PropositionNotes_Table.propositionId, propositionId))
                .orderBy(asc(PropositionNotes_Table.id));

            const responsePayload: ListPropositionNotes_ResponsePayload = notes.map((note) => ({
                ...note,
                createdAt: note.createdAt.toISOString(),
                modifiedAt: note.modifiedAt.toISOString(),
            }));

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/notes/listPropositionNotes').send(next);
        }
    },
);
