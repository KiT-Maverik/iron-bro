import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { CreateReviewCiTokenApi_Request_Schema, RevokeReviewCiTokenApi_Request_Schema } from '@iron-bro/contracts/api';
import { issueReviewCiToken, revokeReviewCiToken } from '../../../services/mcp/ciReviewToken.service.js';
import { createMcpRoute } from '../createMcpRoute.js';
export const createReviewCiTokenRouter = createMcpRoute(
    mcpApiRoutes.createReviewCiToken,
    CreateReviewCiTokenApi_Request_Schema,
    issueReviewCiToken,
);
export const revokeReviewCiTokenRouter = createMcpRoute(
    mcpApiRoutes.revokeReviewCiToken,
    RevokeReviewCiTokenApi_Request_Schema,
    revokeReviewCiToken,
);
