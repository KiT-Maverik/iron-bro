import { createMcpHandler, withMcpAuth } from 'mcp-handler';
import { MCP_REQUIRED_SCOPE, mcpAgentAuthConfigured, verifyMcpBearerToken } from '../../../mcp/agentAuth';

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
    registerAnonymizeReviewSession,
    registerGetReviewSession,
    registerGetReviewSessionResults,
    registerGetPrivateSets,
    registerSavePrivateSet,
    registerDeletePrivateSet,
    registerCreateReviewCiToken,
    registerRevokeReviewCiToken,
    registerGetSignal,
    registerGetSets,
    registerGetNews,
    registerAddSignal,
    registerProposeSignalPublication,
    registerSubmitFeedback,
    registerReport,
    registerCreateSignalComment,
    registerGetSignalComments,
    registerVoteSignalComment,
    registerDeleteSignalComment,
    registerReportSignalComment,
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
        registerAnonymizeReviewSession(server);
        registerGetReviewSession(server);
        registerGetReviewSessionResults(server);
        registerGetPrivateSets(server);
        registerSavePrivateSet(server);
        registerDeletePrivateSet(server);
        registerCreateReviewCiToken(server);
        registerRevokeReviewCiToken(server);
        registerGetSignal(server);
        registerGetSets(server);
        registerGetNews(server);
        registerReport(server);
        registerAddSignal(server);
        registerProposeSignalPublication(server);
        registerSubmitFeedback(server);
        registerCreateSignalComment(server);
        registerGetSignalComments(server);
        registerVoteSignalComment(server);
        registerDeleteSignalComment(server);
        registerReportSignalComment(server);
    },
    {
        serverInfo: { name: 'iron-bro', version: '0.1.0' },
        instructions: IRON_BRO_SERVER_INSTRUCTIONS,
    },
);

const authenticated = withMcpAuth(handler, verifyMcpBearerToken, {
    required: true,
    requiredScopes: [MCP_REQUIRED_SCOPE],
});

const unavailable = () =>
    new Response(JSON.stringify({ code: 'SERVICE_NOT_CONFIGURED', message: 'MCP authentication is not configured' }), {
        status: 503,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
export function GET(request: Request) {
    return mcpAgentAuthConfigured() ? authenticated(request) : unavailable();
}
export function POST(request: Request) {
    return mcpAgentAuthConfigured() ? authenticated(request) : unavailable();
}
