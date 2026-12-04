import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { CreateWebLoginCodeApi_Request_Schema, CreateWebLoginCodeApi_Response_Schema } from '@iron-bro/contracts/api';
import { issueWebLoginCode } from '../../../services/webReviewAuth.service.js';
import { createMcpRoute } from '../createMcpRoute.js';
export const createWebLoginCodeRouter = createMcpRoute(
    mcpApiRoutes.createWebLoginCode,
    CreateWebLoginCodeApi_Request_Schema,
    CreateWebLoginCodeApi_Response_Schema,
    issueWebLoginCode,
);
