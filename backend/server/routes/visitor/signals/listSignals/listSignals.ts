import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { ListSignals_Input_Schema, withPublicCatalogSortDefaults } from '@iron-bro/contracts/api';
import { listPublishedSignals } from '../../../../services/signals/signal.service.js';

export const listSignalsRouter = Router();

/** One route per file. UI catalog reads never create MCP review sessions. */
listSignalsRouter.get(
    `/${visitorRoute.signal.index}`,
    cors({ origin: '*', methods: ['GET'] }),
    async (request: Request, response: Response) => {
        const input = ListSignals_Input_Schema.safeParse(withPublicCatalogSortDefaults(request.query));
        if (!input.success) {
            response
                .status(400)
                .json({ code: 'INVALID_ARGUMENTS', message: 'Invalid category, area, set ID or pagination' });
            return;
        }
        try {
            response.json(await listPublishedSignals(input.data));
        } catch (error) {
            console.error('Catalog list failed', error);
            response.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not read signals' });
        }
    },
);
