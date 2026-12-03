import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { GetReporter_Input_Schema } from '@iron-bro/contracts/api';
import { getPublicReporter } from '../../../../services/reporters/reporter.service.js';

export const getReporterRouter = Router();
getReporterRouter.get(
    `/${visitorRoute.reporter.getById(':id')}`,
    cors({ origin: '*', methods: ['GET'] }),
    async (req: Request, res: Response) => {
        // Opted-out profiles should not remain in shared HTTP caches.
        res.set('Cache-Control', 'no-store');
        const input = GetReporter_Input_Schema.safeParse({ ...req.query, id: req.params.id });
        if (!input.success) {
            res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid reporter ID or pagination' });
            return;
        }
        try {
            const reporter = await getPublicReporter(input.data);
            if (!reporter) {
                res.status(404).json({ code: 'REPORTER_NOT_FOUND', message: 'Reporter not found' });
                return;
            }
            res.json(reporter);
        } catch {
            res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not load reporter' });
        }
    },
);
