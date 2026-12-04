import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { GetSignalsApi_Request_Schema, GetSignalsApi_Response_Schema } from '@iron-bro/contracts/api';
import { deliverFreeSignals } from '../../../services/mcp/mcp.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** Dedicated getSignals endpoint; only valid after internal service authentication. */
export const getSignalsRouter = createMcpRoute(
    mcpApiRoutes.getSignals,
    GetSignalsApi_Request_Schema,
    GetSignalsApi_Response_Schema,
    (input, userId) => deliverFreeSignals(input, userId),
);
