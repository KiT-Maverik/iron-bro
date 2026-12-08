import { Router } from 'express';
import { createWebLoginCodeRouter } from './webLogin/webLogin.js';
import { createReviewCiTokenRouter, revokeReviewCiTokenRouter } from './reviewCiTokens/reviewCiTokens.js';
import { getPrivateSetsRouter, savePrivateSetRouter, deletePrivateSetRouter } from './privateSets/privateSets.js';
import {
    startReviewRouter,
    nextBatchRouter,
    getCurrentReviewSessionRouter,
    getPendingSignalsRouter,
    closeReviewRouter,
    getReviewSessionRouter,
} from './reviewSessions/reviewSessions.js';
import { getThresholdsRouter, setThresholdsRouter } from './thresholds/thresholds.js';
import { getReviewProfilesRouter, saveReviewProfileRouter } from './reviewProfiles/reviewProfiles.js';
import { authenticateMcp } from './authenticateMcp.js';
import { agentAuthRouter } from './agentAuth/agentAuth.js';
import { requireClaimedIronbro } from '../../services/agentIdentity/agentIdentity.service.js';
import { McpHttpError } from '../../services/mcp/mcp.errors.js';
import { getSetsRouter } from './getSets/getSets.js';
import { reportRouter } from './report/report.js';
import { addSignalRouter } from './addSignal/addSignal.js';
import { proposeSignalPublicationRouter } from './proposeSignalPublication/proposeSignalPublication.js';
import { submitFeedbackRouter } from './submitFeedback/submitFeedback.js';
import { getReporterProfileRouter } from './getReporterProfile/getReporterProfile.js';
import { createReporterProfileRouter } from './createReporterProfile/createReporterProfile.js';

/** Business routes are private to the trusted MCP service. */
export const mcpRouter = Router();
// Provision only through the private-key boundary, before UUID-scoped business routes.
mcpRouter.use(agentAuthRouter);
mcpRouter.use(authenticateMcp);
mcpRouter.use(getSetsRouter, getReporterProfileRouter);
mcpRouter.use(async (req, res, next) => {
    try {
        await requireClaimedIronbro((req as typeof req & { mcpUserId: string }).mcpUserId);
        next();
    } catch (error) {
        if (error instanceof McpHttpError) res.status(error.status).json({ code: error.code, message: error.message });
        else res.status(503).json({ code: 'IDENTITY_UNAVAILABLE', message: 'Could not check Iron Bro claim' });
    }
});
mcpRouter.use(
    createReviewCiTokenRouter,
    revokeReviewCiTokenRouter,
    createWebLoginCodeRouter,
    getPrivateSetsRouter,
    savePrivateSetRouter,
    deletePrivateSetRouter,
    startReviewRouter,
    nextBatchRouter,
    getCurrentReviewSessionRouter,
    getPendingSignalsRouter,
    closeReviewRouter,
    getReviewSessionRouter,
    getThresholdsRouter,
    setThresholdsRouter,
    getReviewProfilesRouter,
    saveReviewProfileRouter,
    reportRouter,
    addSignalRouter,
    proposeSignalPublicationRouter,
    submitFeedbackRouter,
    createReporterProfileRouter,
);
