import { mcpApiRoutes } from '@art/api/mcp';
import { GetSignalsPremiumApi_Request_Schema } from '@art/contracts/api';
import { deliverSignals } from '../../../services/mcp/mcp.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** Dedicated getSignalsPremium endpoint; only valid after internal service authentication. */
export const getSignalsPremiumRouter = createMcpRoute(
    mcpApiRoutes.getSignalsPremium, GetSignalsPremiumApi_Request_Schema,
    (input, userId) => deliverSignals(input, userId, true),
);
