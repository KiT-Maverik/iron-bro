import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import { PropositionNotes_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const deletePropositionNoteRouter = Router();

type NoteIdParams = {
    noteId: string;
};

deletePropositionNoteRouter.delete(
    userRoute.proposition.note.getById(':noteId'),
    async (req: Request<NoteIdParams>, res: Response, next: NextFunction) => {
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
                error.basic('invalidId', 'routes/propositions/notes/deletePropositionNote').send(next);
                return;
            }

            error.server('genericServer', 'routes/propositions/notes/deletePropositionNote').send(next);
            return;
        }

        try {
            const { id: noteId } = validationResult.data;

            const [deletedNote] = await db
                .delete(PropositionNotes_Table)
                .where(eq(PropositionNotes_Table.id, noteId))
                .returning({ id: PropositionNotes_Table.id });

            if (!deletedNote) {
                error.basic('notFound', 'routes/propositions/notes/deletePropositionNote').throw();
            }

            res.status(204).send();
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/notes/deletePropositionNote').send(next);
        }
    },
);
