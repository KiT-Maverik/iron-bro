import { createMcpHandler } from 'mcp-handler';

import {
    registerGetThresholds,
    registerSetThresholds,
    registerGetReviewProfiles,
    registerSaveReviewProfile,
    registerGetReviewSignals,
    registerGetReviewSession,
    registerCompleteReviewSession,
    registerGetSampledSignals,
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
    registerGetSignals,
    registerGetSignalsPremium,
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
        registerGetReviewSignals(server);
        registerGetReviewSession(server);
        registerCompleteReviewSession(server);
        registerGetSampledSignals(server);
        registerGetPrivateSets(server);
        registerSavePrivateSet(server);
        registerDeletePrivateSet(server);
        registerCreateReviewCiToken(server);
        registerRevokeReviewCiToken(server);
        registerCreateWebLoginCode(server);
        registerGetSets(server);
        registerGetSignals(server);
        registerGetSignalsPremium(server);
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
