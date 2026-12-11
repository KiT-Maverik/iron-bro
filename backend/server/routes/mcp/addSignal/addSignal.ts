import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { AddSignalApi_Request_Schema, AddSignalApi_Response_Schema } from '@iron-bro/contracts/api';
import { proposeSignal } from '../../../services/mcp/mcp.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** Dedicated addSignal endpoint; only valid after internal service authentication. */
export const addSignalRouter = createMcpRoute(
    mcpApiRoutes.addSignal,
    AddSignalApi_Request_Schema,
    AddSignalApi_Response_Schema,
    (input, userId) => proposeSignal(input, userId),
);
