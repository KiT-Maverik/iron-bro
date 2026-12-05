import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    ProposeSignalPublicationApi_Request_Schema,
    ProposeSignalPublicationApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { proposeSignalPublication } from '../../../services/mcp/signalPublicationProposal.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const proposeSignalPublicationRouter = createMcpRoute(
    mcpApiRoutes.proposeSignalPublication,
    ProposeSignalPublicationApi_Request_Schema,
    ProposeSignalPublicationApi_Response_Schema,
    (input, userId) => proposeSignalPublication(input, userId),
);
