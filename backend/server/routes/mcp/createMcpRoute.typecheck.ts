import type { WebReviewHistory_Output, WebReviewDetail_Output } from '@iron-bro/contracts/api';
import {
    StartReviewApi_Request_Schema,
    StartReviewApi_Response_Schema,
    NextBatchApi_Request_Schema,
    NextBatchApi_Response_Schema,
    GetPendingSignalsApi_Request_Schema,
    GetPendingSignalsApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { mcpApiRoutes } from '@iron-bro/api/mcp';
import type { DeliveryResult } from '../../services/mcp/deliveryResult.js';
import type { GetSignalsPremiumApi_Response } from '@iron-bro/contracts/api';
import {
    startReview,
    nextReviewBatch,
    getPendingReviewSignals,
} from '../../services/mcp/reviewProtocol.service.js';
import { createMcpRoute } from './createMcpRoute.js';

declare const legacyPremiumResponse: GetSignalsPremiumApi_Response;
declare const reviewDetail: WebReviewDetail_Output;

// @ts-expect-error Legacy Premium deliveries must never masquerade as Free deliveries.
const mismatchedLegacyTag: DeliveryResult = { kind: 'free', value: legacyPremiumResponse };

// @ts-expect-error A specific review detail cannot be returned as review history.
const mismatchedBrowserContract: WebReviewHistory_Output = reviewDetail;

// Compile-time proof that start/next/pending use the NEW strict HTTP schemas.
// No obsolete getSignals/getSampledSignals route keys survive.
const start = createMcpRoute(
    mcpApiRoutes.startReview,
    StartReviewApi_Request_Schema,
    StartReviewApi_Response_Schema,
    startReview,
);
const next = createMcpRoute(
    mcpApiRoutes.nextBatch,
    NextBatchApi_Request_Schema,
    NextBatchApi_Response_Schema,
    nextReviewBatch,
);
const pending = createMcpRoute(
    mcpApiRoutes.getPendingSignals,
    GetPendingSignalsApi_Request_Schema,
    GetPendingSignalsApi_Response_Schema,
    getPendingReviewSignals,
);

void [start, next, pending, mismatchedLegacyTag, mismatchedBrowserContract];
