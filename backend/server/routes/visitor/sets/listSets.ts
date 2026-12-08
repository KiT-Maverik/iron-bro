import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { ListSignalSets_Input_Schema } from '@iron-bro/contracts/api';
import { listSignalSets } from '../../../services/sets/set.service.js';

export const listSetsRouter = Router();
listSetsRouter.get(
    '/' + visitorRoute.set.index,
    cors({ origin: '*', methods: ['GET'] }),
    async (req: Request, res: Response) => {
        const input = ListSignalSets_Input_Schema.safeParse(req.query);
        if (!input.success) {
            res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid signal set filters or pagination' });
            return;
        }
        try {
            res.json(await listSignalSets(input.data));
        } catch {
            res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not load signal sets' });
        }
    },
);
