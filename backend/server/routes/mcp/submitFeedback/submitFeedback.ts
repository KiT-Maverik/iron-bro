import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { SubmitFeedbackApi_Request_Schema, SubmitFeedbackApi_Response_Schema } from '@iron-bro/contracts/api';
import { submitPlatformFeedback } from '../../../services/mcp/platformFeedback.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** Only callable with the trusted MCP service key and verified user ID. */
export const submitFeedbackRouter = createMcpRoute(
    mcpApiRoutes.submitFeedback,
    SubmitFeedbackApi_Request_Schema,
    SubmitFeedbackApi_Response_Schema,
    (input, userId) => submitPlatformFeedback(input, userId),
);
