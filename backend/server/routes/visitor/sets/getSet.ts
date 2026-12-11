import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { GetSignalSet_Input_Schema } from '@iron-bro/contracts/api';
import { getSignalSet } from '../../../services/sets/getSet.service.js';

export const getSetRouter = Router();
getSetRouter.get(
    `/${visitorRoute.set.getById(':id')}`,
    cors({ origin: '*', methods: ['GET'] }),
    async (req: Request, res: Response) => {
        const parsed = GetSignalSet_Input_Schema.safeParse({ id: req.params.id });
        if (!parsed.success) {
            res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid set identifier' });
            return;
        }
        try {
            const set = await getSignalSet(parsed.data.id);
            if (!set) {
                res.status(404).json({ code: 'SET_NOT_FOUND', message: 'Signal set not found' });
                return;
            }
            // Community sets may become private or be deleted at any time. Never cache
            // this response: a shared or browser cache would outlive the visibility change.
            res.set('Cache-Control', 'no-store, max-age=0');
            res.json(set);
        } catch {
            res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not load signal set' });
        }
    },
);
