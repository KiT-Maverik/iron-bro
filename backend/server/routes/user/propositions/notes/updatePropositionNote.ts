import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import {
    type UpdatePropositionNote_RequestPayload,
    type UpdatePropositionNote_ResponsePayload,
    updatePropositionNote_RequestPayload,
} from '@art/contracts';
import { PropositionNotes_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const updatePropositionNoteRouter = Router();

type NoteIdParams = {
    noteId: string;
};

updatePropositionNoteRouter.put(
    userRoute.proposition.note.getById(':noteId'),
    async (
        req: Request<NoteIdParams, UpdatePropositionNote_ResponsePayload, UpdatePropositionNote_RequestPayload>,
        res: Response<UpdatePropositionNote_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult } = validation({
            payload: updatePropositionNote_RequestPayload,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.noteId,
            payload: req.body,
        });

        if (!validationResult.success) {
            if (validationResult.code === 'invalidId') {
                error.basic('invalidId', 'routes/propositions/notes/updatePropositionNote').send(next);
                return;
            }

            if (validationResult.code === 'invalidPayload') {
                error.basic('invalidPayload', 'routes/propositions/notes/updatePropositionNote').send(next);
                return;
            }

            error.server('genericServer', 'routes/propositions/notes/updatePropositionNote').send(next);
            return;
        }

        try {
            const { id: noteId, payload } = validationResult.data;

              const [updatedNote] = await db
                 .update(PropositionNotes_Table)
                 .set({
                     ...payload,
                     createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                     modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
                 })
                 .where(eq(PropositionNotes_Table.id, noteId))
                 .returning();

            if (!updatedNote) {
                error.basic('notFound', 'routes/propositions/notes/updatePropositionNote').throw();
            }

            const responsePayload: UpdatePropositionNote_ResponsePayload = {
                ...updatedNote,
                createdAt: updatedNote.createdAt.toISOString(),
                modifiedAt: updatedNote.modifiedAt.toISOString(),
            };

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/notes/updatePropositionNote').send(next);
        }
    },
);
