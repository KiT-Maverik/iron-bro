import { Router, type Response } from 'express';
import { z } from 'zod';
import {
    ReporterProfileApi_CreateRequest_Schema,
    ReporterProfileApi_UpdateRequest_Schema,
} from '@iron-bro/contracts/api';
import {
    createOwnReporterProfile,
    getOwnReporterProfile,
    updateOwnReporterProfile,
} from '../../services/reporterProfile/reporterProfile.service.js';
import { McpHttpError } from '../../services/mcp/mcp.errors.js';
import { authenticateMcp, type McpAuthenticatedRequest } from '../mcp/authenticateMcp.js';

/** Trusted server-to-server account API: GET/POST/PATCH /api/user/reporter-profile. */
export const reporterProfileRouter = Router();
reporterProfileRouter.use(authenticateMcp);

const send =
    <Output>(operation: (req: McpAuthenticatedRequest) => Promise<Output>) =>
    async (req: McpAuthenticatedRequest, res: Response) => {
        try {
            res.json(await operation(req));
        } catch (error) {
            if (error instanceof z.ZodError)
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid reporter profile data' });
            else if (error instanceof McpHttpError)
                res.status(error.status).json({ code: error.code, message: error.message });
            else {
                console.error('Account profile operation failed');
                res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Account profile operation failed' });
            }
        }
    };

reporterProfileRouter.get(
    '/reporter-profile',
    send((req) => getOwnReporterProfile(req.mcpUserId!)),
);
reporterProfileRouter.post(
    '/reporter-profile',
    send((req) => createOwnReporterProfile(ReporterProfileApi_CreateRequest_Schema.parse(req.body), req.mcpUserId!)),
);
reporterProfileRouter.patch(
    '/reporter-profile',
    send((req) => updateOwnReporterProfile(ReporterProfileApi_UpdateRequest_Schema.parse(req.body), req.mcpUserId!)),
);
