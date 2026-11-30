import { Router, type NextFunction, type Request, type Response } from 'express';
import { asc } from 'drizzle-orm';

import { userRoute } from '@art/api';
import { type ListPropositions_ResponsePayload } from '@art/contracts';
import { Propositions_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error } from '@services';

export const listPropositionsRouter = Router();

listPropositionsRouter.get(
    userRoute.proposition.index,
    async (_req: Request, res: Response<ListPropositions_ResponsePayload>, next: NextFunction) => {
        try {
            const propositions = await db
                .select()
                .from(Propositions_Table)
                .orderBy(asc(Propositions_Table.id));

            const responsePayload: ListPropositions_ResponsePayload = propositions.map((proposition) => ({
                ...proposition,
                createdAt: proposition.createdAt.toISOString(),
                modifiedAt: proposition.modifiedAt.toISOString(),
            }));

            res.json(responsePayload);
        } catch (caughtError) {
            error.normalization(caughtError, 'routes/propositions/listPropositions').send(next);
        }
    },
);
