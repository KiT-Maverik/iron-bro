import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { GetSetsApi_Request_Schema, GetSetsApi_Response_Schema } from '@iron-bro/contracts/api';
import { listAllSignalSets } from '../../../services/sets/set.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** Read-only authenticated MCP call: no session, no report gate. */
export const getSetsRouter = createMcpRoute(
    mcpApiRoutes.getSets,
    GetSetsApi_Request_Schema,
    GetSetsApi_Response_Schema,
    async (input) => listAllSignalSets(input),
);
