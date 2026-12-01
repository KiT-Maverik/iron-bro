/**
 * HISTORICAL ART BACKEND EXAMPLE ONLY, NOT EXECUTABLE.
 * Original file: backend/server/routes/user/propositions/notes/createPropositionNote.ts
 * Learning value: Nested resource creation: validate parent ID + request body, check parent existence, insert child, return HTTP 201.
 *
 * Dependencies (Art contracts, Art tables, JWT middleware, error layer) are retired.
 * Do not import, export, compile or run this code. Implement any future Iron Bro
 * endpoint using current @iron-bro/contracts/api, @iron-bro/api paths, and auth policies.
 */

/* Original source retained as reference:
import { eq } from 'drizzle-orm';

import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@iron-bro/api';
import {
    type CreatePropositionNote_RequestPayload,
    type CreatePropositionNote_ResponsePayload,
    createPropositionNote_RequestPayload,
} from '@iron-bro/contracts';
import { PropositionNotes_Table, Propositions_Table } from '@iron-bro/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const createPropositionNoteRouter = Router();

type PropositionIdParams = {
    propositionId: string;
};

createPropositionNoteRouter.post(
    userRoute.proposition.note.index(':propositionId'),
    async (
        req: Request<PropositionIdParams, CreatePropositionNote_ResponsePayload, CreatePropositionNote_RequestPayload>,
        res: Response<CreatePropositionNote_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult } = validation({
            payload: createPropositionNote_RequestPayload,
            filters: null,
            sorting: null,
            id: true,
        }).run({
            id: req.params.propositionId,
            payload: req.body,
        });

        if (!validationResult.success) {
            if (validationResult.code === 'invalidId') {
                error.basic('invalidId', 'routes/propositions/notes/createPropositionNote').send(next);
                return;
            }

            if (validationResult.code === 'invalidPayload') {
                error.basic('invalidPayload', 'routes/propositions/notes/createPropositionNote').send(next);
                return;
            }

            error.server('genericServer', 'routes/propositions/notes/createPropositionNote').send(next);
            return;
        }

        try {
            const { id: propositionId, payload } = validationResult.data;

            const [existingProposition] = await db
                .select({ id: Propositions_Table.id })
                .from(Propositions_Table)
                .where(eq(Propositions_Table.id, propositionId))
                .limit(1);

            if (!existingProposition) {
                error.basic('notFound', 'routes/propositions/notes/createPropositionNote').throw();
            }

              const [createdNote] = await db
                 .insert(PropositionNotes_Table)
                 .values({
                     ...payload,
                     propositionId,
                     createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                     modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
                 })
                 .returning();

            if (!createdNote) {
                return error.server('genericServer', 'routes/propositions/notes/createPropositionNote').throw();
            }

            const responsePayload: CreatePropositionNote_ResponsePayload = {
                ...createdNote,
                createdAt: createdNote.createdAt.toISOString(),
                modifiedAt: createdNote.modifiedAt.toISOString(),
            };

            res.status(201).json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/notes/createPropositionNote').send(next);
        }
    },
);

*/
