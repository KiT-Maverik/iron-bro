import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { type GetPropositionNote_ResponsePayload } from '@art/contracts';
import { PropositionNotes_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const getPropositionNoteRouter = Router();

type NoteIdParams = {
    noteId: string;
};

getPropositionNoteRouter.get(
    userRoute.proposition.note.getById(':noteId'),
    async (
        req: Request<NoteIdParams, GetPropositionNote_ResponsePayload>,
        res: Response<GetPropositionNote_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult } = validation({
            payload: null,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.noteId,
        });

        if (!validationResult.success) {
            if (validationResult.code === 'invalidId') {
                error.basic('invalidId', 'routes/propositions/notes/getPropositionNote').send(next);
                return;
            }

            error.server('genericServer', 'routes/propositions/notes/getPropositionNote').send(next);
            return;
        }

        try {
            const { id: noteId } = validationResult.data;

            const [existing] = await db
                .select()
                .from(PropositionNotes_Table)
                .where(eq(PropositionNotes_Table.id, noteId))
                .limit(1);

             if (!existing) {
                error.basic('notFound', 'routes/propositions/notes/getPropositionNote').throw();
            }

            const responsePayload: GetPropositionNote_ResponsePayload = {
                ...existing,
                createdAt: existing.createdAt.toISOString(),
                modifiedAt: existing.modifiedAt.toISOString(),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/notes/getPropositionNote').send(next);
        }
    },
);
