import type {
    GetSignalsApi_Response,
    GetSignalsPremiumApi_Response,
    WebReviewHistory_Output,
    WebReviewDetail_Output,
} from '@iron-bro/contracts/api';
import {
    GetSignalsApi_Request_Schema,
    GetSignalsApi_Response_Schema,
    GetSampledSignalsApi_Request_Schema,
    GetSampledSignalsApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { mcpApiRoutes } from '@iron-bro/api/mcp';
import type { DeliveryResult } from '../../services/mcp/deliveryResult.js';
import type { deliverFreeSignals } from '../../services/mcp/mcp.service.js';
import { deliverPremiumSignals, deliverReviewSignals } from '../../services/mcp/mcp.service.js';
import { createMcpRoute } from './createMcpRoute.js';

declare const premiumResponse: GetSignalsPremiumApi_Response;
declare const reviewDetail: WebReviewDetail_Output;

// @ts-expect-error Premium responses must not be tagged as Free deliveries.
const mismatchedTag: DeliveryResult = { kind: 'free', value: premiumResponse };

// @ts-expect-error A review detail response is not a review history response.
const mismatchedBrowserContract: WebReviewHistory_Output = reviewDetail;

// @ts-expect-error A Premium operation must never implement the Free MCP endpoint.
const invalidFreeOperation: (
    input: Parameters<typeof deliverFreeSignals>[0],
    userId: string,
) => Promise<GetSignalsApi_Response> = deliverPremiumSignals;

createMcpRoute(mcpApiRoutes.getSignals, GetSignalsApi_Request_Schema, GetSignalsApi_Response_Schema, (input, userId) =>
    // @ts-expect-error The adapter rejects the wrong Free operation return type.
    deliverPremiumSignals(input, userId),
);

createMcpRoute(
    mcpApiRoutes.getSampledSignals,
    GetSampledSignalsApi_Request_Schema,
    GetSampledSignalsApi_Response_Schema,
    // @ts-expect-error Regular review lacks sampled provenance and cannot serve this endpoint.
    (input, userId) => deliverReviewSignals(input, userId, true, input.reviewSessionId),
);

void [mismatchedTag, mismatchedBrowserContract, invalidFreeOperation];
