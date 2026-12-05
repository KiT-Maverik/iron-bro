import { createMcpHandler } from 'mcp-handler';

import {
    registerGetThresholds,
    registerSetThresholds,
    registerGetReviewProfiles,
    registerSaveReviewProfile,
    registerStartReview,
    registerNextBatch,
    registerGetCurrentReviewSession,
    registerGetPendingSignals,
    registerCloseReview,
    registerGetReviewSession,
    registerGetPrivateSets,
    registerSavePrivateSet,
    registerDeletePrivateSet,
    registerCreateReviewCiToken,
    registerRevokeReviewCiToken,
    registerCreateWebLoginCode,
    registerGetSets,
    registerAddSignal,
    registerProposeSignalPublication,
    registerSubmitFeedback,
    registerReport,
    registerGetReporterProfile,
    registerCreateReporterProfile,
} from '../../../mcp';
import { IRON_BRO_SERVER_INSTRUCTIONS } from '../../../mcp/serverInstructions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Single MCP Streamable HTTP endpoint. Actual tool registration and logic
 * live independently under frontend/web/mcp/<toolName>/<toolName>.ts.
 * Registration uses the barrel only; no DB access takes place in this route.
 */
const handler = createMcpHandler(
    (server) => {
        registerGetThresholds(server);
        registerSetThresholds(server);
        registerGetReviewProfiles(server);
        registerSaveReviewProfile(server);
        registerStartReview(server);
        registerNextBatch(server);
        registerGetCurrentReviewSession(server);
        registerGetPendingSignals(server);
        registerCloseReview(server);
        registerGetReviewSession(server);
        registerGetPrivateSets(server);
        registerSavePrivateSet(server);
        registerDeletePrivateSet(server);
        registerCreateReviewCiToken(server);
        registerRevokeReviewCiToken(server);
        registerCreateWebLoginCode(server);
        registerGetSets(server);
        registerReport(server);
        registerAddSignal(server);
        registerProposeSignalPublication(server);
        registerSubmitFeedback(server);
        registerGetReporterProfile(server);
        registerCreateReporterProfile(server);
    },
    {
        serverInfo: { name: 'iron-bro', version: '0.1.0' },
        instructions: IRON_BRO_SERVER_INSTRUCTIONS,
    },
);

export { handler as GET, handler as POST };
