import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { ListReporters_Input_Schema } from '@iron-bro/contracts/api';
import { listPublicReporters } from '../../../../services/reporters/reporter.service.js';

export const listReportersRouter = Router();
listReportersRouter.get(
    `/${visitorRoute.reporter.index}`,
    cors({ origin: '*', methods: ['GET'] }),
    async (req: Request, res: Response) => {
        // Opted-out profiles should not remain in shared HTTP caches.
        res.set('Cache-Control', 'no-store');
        const input = ListReporters_Input_Schema.safeParse(req.query);
        if (!input.success) {
            res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid reporter pagination' });
            return;
        }
        try {
            res.json(await listPublicReporters(input.data));
        } catch {
            res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not load reporters' });
        }
    },
);
