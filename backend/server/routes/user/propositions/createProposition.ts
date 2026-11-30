import { Router, type NextFunction, type Request, type Response } from 'express';

import { userRoute } from '@art/api';
import {
    type CreateProposition_RequestPayload,
    type CreateProposition_ResponsePayload,
    createProposition_RequestPayload,
} from '@art/contracts';
import { Propositions_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error, validation } from '@services';

export const createPropositionRouter = Router();

createPropositionRouter.post(
    userRoute.proposition.index,
    async (
        req: Request<Record<string, never>, CreateProposition_ResponsePayload, CreateProposition_RequestPayload>,
        res: Response<CreateProposition_ResponsePayload>,
        next: NextFunction,
    ) => {
        const { validationResult } = validation({
            payload: createProposition_RequestPayload,
            filters: null,
            sorting: null,
            id: false,
        }).run({
            payload: req.body,
        });

        if (!validationResult.success) {
            if (validationResult.code === 'invalidPayload') {
                error.basic('invalidPayload', 'routes/propositions/createProposition').send(next);
                return;
            }

            error.server('genericServer', 'routes/propositions/createProposition').send(next);
            return;
        }

        try {
            const { payload } = validationResult.data;

              const [createdProposition] = await db
                 .insert(Propositions_Table)
                 .values({
                     ...payload as typeof Propositions_Table.$inferInsert,
                     createdAt: payload.createdAt ? new Date(payload.createdAt) : undefined,
                     modifiedAt: payload.modifiedAt ? new Date(payload.modifiedAt) : undefined,
                 })
                 .returning();

            if (!createdProposition) {
                return error.server('genericServer', 'routes/propositions/createProposition').throw();
            }

            const responsePayload: CreateProposition_ResponsePayload = {
                ...createdProposition,
                createdAt: createdProposition.createdAt.toISOString(),
                modifiedAt: createdProposition.modifiedAt.toISOString(),
            };

            res.status(201).json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/createProposition').send(next);
        }
    },
);
