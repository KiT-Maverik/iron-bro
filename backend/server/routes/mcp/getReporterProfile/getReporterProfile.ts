import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { GetReporterProfileApi_Request_Schema, GetReporterProfileApi_Response_Schema } from '@iron-bro/contracts/api';
import { getOwnReporterProfile } from '../../../services/reporterProfile/reporterProfile.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const getReporterProfileRouter = createMcpRoute(
    mcpApiRoutes.getReporterProfile,
    GetReporterProfileApi_Request_Schema,
    GetReporterProfileApi_Response_Schema,
    (_input, userId) => getOwnReporterProfile(userId),
);
