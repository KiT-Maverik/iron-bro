import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { ReportApi_Request_Schema, ReportApi_Response_Schema } from '@iron-bro/contracts/api';
import { saveReport } from '../../../services/mcp/mcp.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** Dedicated report endpoint; only valid after internal service authentication. */
export const reportRouter = createMcpRoute(
    mcpApiRoutes.report,
    ReportApi_Request_Schema,
    ReportApi_Response_Schema,
    (input, userId) => saveReport(input, userId),
);
