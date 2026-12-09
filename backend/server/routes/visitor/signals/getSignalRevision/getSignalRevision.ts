import cors from 'cors';
import { Router, type Request, type Response } from 'express';
import { visitorRoute } from '@iron-bro/api';
import { GetSignalRevision_Input_Schema } from '@iron-bro/contracts/api';
import { getPublishedSignalRevision } from '../../../../services/signals/getSignalRevision.service.js';

export const getSignalRevisionRouter = Router();

getSignalRevisionRouter.get(
    `/${visitorRoute.signal.getRevision(':id', ':revisionNumber')}`,
    cors({ origin: '*', methods: ['GET'] }),
    async (request: Request, response: Response) => {
        const rawVersion = request.params.revisionNumber;
        const input = GetSignalRevision_Input_Schema.safeParse({
            id: request.params.id,
            revisionNumber:
                typeof rawVersion === 'string' && /^[1-9][0-9]{0,9}$/.test(rawVersion)
                    ? Number(rawVersion)
                    : NaN,
        });
        if (!input.success) {
            response.status(400).json({
                code: 'INVALID_ARGUMENTS',
                message: 'Use a valid published signal UUID and positive revision number',
            });
            return;
        }
        try {
            const revision = await getPublishedSignalRevision(input.data);
            if (!revision) {
                response.status(404).json({
                    code: 'SIGNAL_REVISION_NOT_FOUND',
                    message: 'No published revision matches this signal and revision number',
                });
                return;
            }
            response.json(revision);
        } catch (error) {
            // Log only the error class to avoid accidentally logging content or
            // PII-bearing exception details from corrupt serialized payloads.
            console.error('Published signal revision fetch failed', (error as Error)?.name ?? 'UnknownError');
            response.status(500).json({
                code: 'SIGNAL_REVISION_UNAVAILABLE',
                message: 'Published signal revision could not be loaded; retry later or contact support',
            });
        }
    },
);
