import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    GetReviewSessionResultsApi_Request_Schema,
    GetReviewSessionResultsApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { getReviewSessionResults } from '../../../services/mcp/reviewResults.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const getReviewSessionResultsRouter = createMcpRoute(
    mcpApiRoutes.getReviewSessionResults,
    GetReviewSessionResultsApi_Request_Schema,
    GetReviewSessionResultsApi_Response_Schema,
    getReviewSessionResults,
);
