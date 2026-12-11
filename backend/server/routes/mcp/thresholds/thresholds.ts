import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    GetThresholdsApi_Request_Schema,
    GetThresholdsApi_Response_Schema,
    SetThresholdsApi_Request_Schema,
    SetThresholdsApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { getThresholds, setThresholds } from '../../../services/mcp/threshold.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const getThresholdsRouter = createMcpRoute(
    mcpApiRoutes.getThresholds,
    GetThresholdsApi_Request_Schema,
    GetThresholdsApi_Response_Schema,
    getThresholds,
);
export const setThresholdsRouter = createMcpRoute(
    mcpApiRoutes.setThresholds,
    SetThresholdsApi_Request_Schema,
    SetThresholdsApi_Response_Schema,
    setThresholds,
);
