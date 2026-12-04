import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { GetSampledSignalsApi_Request_Schema, GetSampledSignalsApi_Response_Schema } from '@iron-bro/contracts/api';
import { deliverSignals } from '../../../services/mcp/mcp.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const getSampledSignalsRouter = createMcpRoute(
    mcpApiRoutes.getSampledSignals,
    GetSampledSignalsApi_Request_Schema,
    GetSampledSignalsApi_Response_Schema,
    ({ reviewSessionId, mode, seed, ...filters }, userId) =>
        deliverSignals(filters, userId, true, reviewSessionId, { mode, seed }),
);
