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
import { resolveMcpAccountRouter } from './resolveAccount/resolveMcpAccount.js';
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
mcpRouter.use(resolveMcpAccountRouter);
mcpRouter.use(authenticateMcp);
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
    getSetsRouter,
    reportRouter,
    addSignalRouter,
    proposeSignalPublicationRouter,
    submitFeedbackRouter,
    getReporterProfileRouter,
    createReporterProfileRouter,
);
