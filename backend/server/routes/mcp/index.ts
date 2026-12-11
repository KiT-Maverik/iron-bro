import {
    createSignalCommentRouter,
    getSignalCommentsRouter,
    voteSignalCommentRouter,
    deleteSignalCommentRouter,
    reportSignalCommentRouter,
} from './signalDiscussions/signalDiscussions.js';
import { Router } from 'express';
import { createReviewCiTokenRouter, revokeReviewCiTokenRouter } from './reviewCiTokens/reviewCiTokens.js';
import { getPrivateSetsRouter, savePrivateSetRouter, deletePrivateSetRouter } from './privateSets/privateSets.js';
import {
    startReviewRouter,
    nextBatchRouter,
    getCurrentReviewSessionRouter,
    getPendingSignalsRouter,
    closeReviewRouter,
    anonymizeReviewSessionRouter,
    getReviewSessionRouter,
} from './reviewSessions/reviewSessions.js';
import { getReviewSessionResultsRouter } from './reviewSessions/reviewResults.js';
import { getThresholdsRouter, setThresholdsRouter } from './thresholds/thresholds.js';
import { getReviewProfilesRouter, saveReviewProfileRouter } from './reviewProfiles/reviewProfiles.js';
import { authenticateMcp } from './authenticateMcp.js';
import { agentAuthRouter } from './agentAuth/agentAuth.js';
import { getSetsRouter } from './getSets/getSets.js';
import { getNewsRouter } from './getNews/getNews.js';
import { getSignalMcpRouter } from './getSignal/getSignal.js';
import { reportRouter } from './report/report.js';
import { addSignalRouter } from './addSignal/addSignal.js';
import { proposeSignalPublicationRouter } from './proposeSignalPublication/proposeSignalPublication.js';
import { submitFeedbackRouter } from './submitFeedback/submitFeedback.js';

/** Business routes are private to the trusted MCP service. */
export const mcpRouter = Router();
// Provision only through the private-key boundary, before UUID-scoped business routes.
mcpRouter.use(agentAuthRouter);
mcpRouter.use(authenticateMcp);
mcpRouter.use(getSetsRouter);
mcpRouter.use(getSignalMcpRouter);
mcpRouter.use(getNewsRouter);
mcpRouter.use(
    createReviewCiTokenRouter,
    revokeReviewCiTokenRouter,
    getPrivateSetsRouter,
    savePrivateSetRouter,
    deletePrivateSetRouter,
    startReviewRouter,
    nextBatchRouter,
    getCurrentReviewSessionRouter,
    getPendingSignalsRouter,
    closeReviewRouter,
    anonymizeReviewSessionRouter,
    getReviewSessionRouter,
    getReviewSessionResultsRouter,
    getThresholdsRouter,
    setThresholdsRouter,
    getReviewProfilesRouter,
    saveReviewProfileRouter,
    reportRouter,
    addSignalRouter,
    proposeSignalPublicationRouter,
    submitFeedbackRouter,
    createSignalCommentRouter,
    getSignalCommentsRouter,
    voteSignalCommentRouter,
    deleteSignalCommentRouter,
    reportSignalCommentRouter,
);
