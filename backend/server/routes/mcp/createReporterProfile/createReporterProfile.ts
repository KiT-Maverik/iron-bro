import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    CreateReporterProfileApi_Request_Schema,
    CreateReporterProfileApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { createOwnReporterProfile } from '../../../services/reporterProfile/reporterProfile.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const createReporterProfileRouter = createMcpRoute(
    mcpApiRoutes.createReporterProfile,
    CreateReporterProfileApi_Request_Schema,
    CreateReporterProfileApi_Response_Schema,
    (input, userId) => createOwnReporterProfile(input, userId),
);
