import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { GetSignal_Input_Schema } from '@iron-bro/contracts/api';
import { getPublishedSignal } from '../../../../services/signals/signal.service.js';

export const getSignalRouter = Router();

getSignalRouter.get(
    `/${visitorRoute.signal.getById(':id')}`,
    cors({ origin: '*', methods: ['GET'] }),
    async (request: Request, response: Response) => {
        const input = GetSignal_Input_Schema.safeParse(request.params);
        if (!input.success) {
            response.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid signal identifier' });
            return;
        }
        try {
            const signal = await getPublishedSignal(input.data);
            if (!signal) {
                response.status(404).json({ code: 'SIGNAL_NOT_FOUND', message: 'Signal not found' });
                return;
            }
            response.json(signal);
        } catch (error) {
            console.error('Catalog detail failed', error);
            response.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not read signal' });
        }
    },
);
