import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    StartReviewApi_Request_Schema,
    StartReviewApi_Response_Schema,
    NextBatchApi_Request_Schema,
    NextBatchApi_Response_Schema,
    GetCurrentReviewSessionApi_Request_Schema,
    GetCurrentReviewSessionApi_Response_Schema,
    GetPendingSignalsApi_Request_Schema,
    GetPendingSignalsApi_Response_Schema,
    CloseReviewApi_Request_Schema,
    CloseReviewApi_Response_Schema,
    AnonymizeReviewSessionApi_Request_Schema,
    AnonymizeReviewSessionApi_Response_Schema,
    GetReviewSessionApi_Request_Schema,
    GetReviewSessionApi_Response_Schema,
} from '@iron-bro/contracts/api';
import {
    startReview,
    nextReviewBatch,
    getCurrentReviewSession,
    getPendingReviewSignals,
    closeReview,
} from '../../../services/mcp/reviewProtocol.service.js';
import { getReviewSession } from '../../../services/mcp/reviewSession.service.js';
import { anonymizeReviewSession } from '../../../services/mcp/reviewAnonymization.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const startReviewRouter = createMcpRoute(
    mcpApiRoutes.startReview,
    StartReviewApi_Request_Schema,
    StartReviewApi_Response_Schema,
    startReview,
);
export const nextBatchRouter = createMcpRoute(
    mcpApiRoutes.nextBatch,
    NextBatchApi_Request_Schema,
    NextBatchApi_Response_Schema,
    nextReviewBatch,
);
export const getCurrentReviewSessionRouter = createMcpRoute(
    mcpApiRoutes.getCurrentReviewSession,
    GetCurrentReviewSessionApi_Request_Schema,
    GetCurrentReviewSessionApi_Response_Schema,
    getCurrentReviewSession,
);
export const getPendingSignalsRouter = createMcpRoute(
    mcpApiRoutes.getPendingSignals,
    GetPendingSignalsApi_Request_Schema,
    GetPendingSignalsApi_Response_Schema,
    getPendingReviewSignals,
);
export const closeReviewRouter = createMcpRoute(
    mcpApiRoutes.closeReview,
    CloseReviewApi_Request_Schema,
    CloseReviewApi_Response_Schema,
    closeReview,
);
export const getReviewSessionRouter = createMcpRoute(
    mcpApiRoutes.getReviewSession,
    GetReviewSessionApi_Request_Schema,
    GetReviewSessionApi_Response_Schema,
    getReviewSession,
);

export const anonymizeReviewSessionRouter = createMcpRoute(
    mcpApiRoutes.anonymizeReviewSession,
    AnonymizeReviewSessionApi_Request_Schema,
    AnonymizeReviewSessionApi_Response_Schema,
    anonymizeReviewSession,
);
