import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { GetSignalStatistics_Input_Schema } from '@iron-bro/contracts/api';
import { getPublishedSignalStatistics } from '../../../../services/signals/signal.service.js';

export const statisticsRouter = Router();

statisticsRouter.get(
    `/${visitorRoute.signal.statistics(':id')}`,
    cors({ origin: '*', methods: ['GET'] }),
    async (request: Request, response: Response) => {
        const input = GetSignalStatistics_Input_Schema.safeParse(request.params);
        if (!input.success) {
            response.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid signal ID' });
            return;
        }
        try {
            const statistics = await getPublishedSignalStatistics(input.data);
            if (!statistics) {
                response.status(404).json({ code: 'SIGNAL_NOT_FOUND', message: 'Signal not found' });
                return;
            }
            response.json(statistics);
        } catch (error) {
            console.error('Signal statistics lookup failed', error);
            response.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not read signal statistics' });
        }
    },
);
