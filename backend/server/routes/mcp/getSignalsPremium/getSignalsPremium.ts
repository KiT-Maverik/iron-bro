import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { GetSignalsPremiumApi_Request_Schema, GetSignalsPremiumApi_Response_Schema } from '@iron-bro/contracts/api';
import { deliverPremiumSignals } from '../../../services/mcp/mcp.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** Dedicated getSignalsPremium endpoint; only valid after internal service authentication. */
export const getSignalsPremiumRouter = createMcpRoute(
    mcpApiRoutes.getSignalsPremium,
    GetSignalsPremiumApi_Request_Schema,
    GetSignalsPremiumApi_Response_Schema,
    (input, userId) => deliverPremiumSignals(input, userId),
);
