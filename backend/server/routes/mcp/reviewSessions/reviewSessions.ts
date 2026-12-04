import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    GetReviewSignalsApi_Request_Schema,
    GetReviewSessionApi_Request_Schema,
    CompleteReviewSessionApi_Request_Schema,
    GetReviewSignalsApi_Response_Schema,
    GetReviewSessionApi_Response_Schema,
    CompleteReviewSessionApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { deliverReviewSignals } from '../../../services/mcp/mcp.service.js';
import { getReviewSession, completeReviewSession } from '../../../services/mcp/reviewSession.service.js';
import { createMcpRoute } from '../createMcpRoute.js';
import { db } from '../../../lib/postgres.js';
import { and, eq, gt } from 'drizzle-orm';
import { Subscriptions_Table } from '@iron-bro/db/restricted';

async function isAccountPremium(userId: string) {
    const [sub] = await db
        .select({ id: Subscriptions_Table.id })
        .from(Subscriptions_Table)
        .where(
            and(
                eq(Subscriptions_Table.userId, userId),
                eq(Subscriptions_Table.status, 'active'),
                gt(Subscriptions_Table.currentPeriodEnd, new Date()),
            ),
        )
        .limit(1);
    return Boolean(sub);
}
export const getReviewSignalsRouter = createMcpRoute(
    mcpApiRoutes.getReviewSignals,
    GetReviewSignalsApi_Request_Schema,
    GetReviewSignalsApi_Response_Schema,
    async ({ reviewSessionId, ...filters }, userId) =>
        deliverReviewSignals(filters, userId, await isAccountPremium(userId), reviewSessionId),
);
export const getReviewSessionRouter = createMcpRoute(
    mcpApiRoutes.getReviewSession,
    GetReviewSessionApi_Request_Schema,
    GetReviewSessionApi_Response_Schema,
    getReviewSession,
);
export const completeReviewSessionRouter = createMcpRoute(
    mcpApiRoutes.completeReviewSession,
    CompleteReviewSessionApi_Request_Schema,
    CompleteReviewSessionApi_Response_Schema,
    completeReviewSession,
);
