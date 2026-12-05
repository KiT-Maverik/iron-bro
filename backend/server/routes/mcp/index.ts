import { Router } from 'express';
import { createWebLoginCodeRouter } from './webLogin/webLogin.js';
import { createReviewCiTokenRouter, revokeReviewCiTokenRouter } from './reviewCiTokens/reviewCiTokens.js';
import { getPrivateSetsRouter, savePrivateSetRouter, deletePrivateSetRouter } from './privateSets/privateSets.js';
import { getSampledSignalsRouter } from './sampleSignals/sampleSignals.js';
import {
    getReviewSignalsRouter,
    getReviewSessionRouter,
    completeReviewSessionRouter,
} from './reviewSessions/reviewSessions.js';
import { getThresholdsRouter, setThresholdsRouter } from './thresholds/thresholds.js';
import { getReviewProfilesRouter, saveReviewProfileRouter } from './reviewProfiles/reviewProfiles.js';
import { authenticateMcp } from './authenticateMcp.js';
import { getSignalsRouter } from './getSignals/getSignals.js';
import { getSetsRouter } from './getSets/getSets.js';
import { getSignalsPremiumRouter } from './getSignalsPremium/getSignalsPremium.js';
import { reportRouter } from './report/report.js';
import { addSignalRouter } from './addSignal/addSignal.js';
import { proposeSignalPublicationRouter } from './proposeSignalPublication/proposeSignalPublication.js';
import { submitFeedbackRouter } from './submitFeedback/submitFeedback.js';
import { getReporterProfileRouter } from './getReporterProfile/getReporterProfile.js';
import { createReporterProfileRouter } from './createReporterProfile/createReporterProfile.js';

/** Business routes are private to the trusted MCP service. */
export const mcpRouter = Router();
mcpRouter.use(authenticateMcp);
mcpRouter.use(
    createReviewCiTokenRouter,
    revokeReviewCiTokenRouter,
    createWebLoginCodeRouter,
    getPrivateSetsRouter,
    savePrivateSetRouter,
    deletePrivateSetRouter,
    getSampledSignalsRouter,
    getReviewSignalsRouter,
    getReviewSessionRouter,
    completeReviewSessionRouter,
    getThresholdsRouter,
    setThresholdsRouter,
    getReviewProfilesRouter,
    saveReviewProfileRouter,
    getSetsRouter,
    getSignalsRouter,
    getSignalsPremiumRouter,
    reportRouter,
    addSignalRouter,
    proposeSignalPublicationRouter,
    submitFeedbackRouter,
    getReporterProfileRouter,
    createReporterProfileRouter,
);
