import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { listSignalSets } from '../../../services/sets/set.service.js';

export const listSetsRouter = Router();
listSetsRouter.get(
    `/${visitorRoute.set.index}`,
    cors({ origin: '*', methods: ['GET'] }),
    async (_req: Request, res: Response) => {
        try {
            res.json(await listSignalSets());
        } catch {
            res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not load signal sets' });
        }
    },
);
