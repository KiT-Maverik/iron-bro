import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { GetSignalApi_Request_Schema, GetSignalApi_Response_Schema } from '@iron-bro/contracts/api';
import { getPublishedSignal } from '../../../services/signals/signal.service.js';
import { McpHttpError } from '../../../services/mcp/mcp.errors.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** Authenticated read of public catalog detail, independent of review issuance. */
export const getSignalMcpRouter = createMcpRoute(
    mcpApiRoutes.getSignal,
    GetSignalApi_Request_Schema,
    GetSignalApi_Response_Schema,
    async (input) => {
        const signal = await getPublishedSignal(input);
        if (!signal) throw new McpHttpError(404, 'SIGNAL_NOT_FOUND', 'Signal not found');
        return { signal };
    },
);
