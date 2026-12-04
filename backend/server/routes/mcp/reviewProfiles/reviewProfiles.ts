import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    GetReviewProfilesApi_Request_Schema,
    SaveReviewProfileApi_Request_Schema,
    GetReviewProfilesApi_Response_Schema,
    SaveReviewProfileApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { getReviewProfiles, saveReviewProfile } from '../../../services/mcp/reviewProfile.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const getReviewProfilesRouter = createMcpRoute(
    mcpApiRoutes.getReviewProfiles,
    GetReviewProfilesApi_Request_Schema,
    GetReviewProfilesApi_Response_Schema,
    getReviewProfiles,
);
export const saveReviewProfileRouter = createMcpRoute(
    mcpApiRoutes.saveReviewProfile,
    SaveReviewProfileApi_Request_Schema,
    SaveReviewProfileApi_Response_Schema,
    saveReviewProfile,
);
