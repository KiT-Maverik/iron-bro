import express from 'express';
import { rewardsRouter } from './routes/rewards.js';
import { publicSignalDiscussionsRouter, webSignalDiscussionsRouter } from './routes/webSignalDiscussions.js';
import { webRegistrationRouter } from './routes/webRegistration.js';
import { ownerAccountRouter } from './routes/ownerAccount.js';
import { meatbagAuthRouter } from './routes/meatbagAuth.js';
import { agentWebRouter } from './routes/agentWeb.js';
import { webReviewsRouter } from './routes/webReviews.js';
import { webSecurityGrantRouter } from './routes/webSecurityGrant.js';
import { shareReviewRouter } from './routes/visitor/reviews/shareReview.js';
import { reviewCiResultsRouter } from './routes/visitor/reviews/ciResults.js';
import { apiModule } from '@iron-bro/api';
import { mcpApiBase } from '@iron-bro/api/mcp';
import {
    listSignalsRouter,
    getSignalRouter,
    getSignalRevisionRouter,
    statisticsRouter,
} from './routes/visitor/signals/index.js';
import { mcpRouter } from './routes/mcp/index.js';
import { listSetsRouter } from './routes/visitor/sets/listSets.js';
import { getSetRouter } from './routes/visitor/sets/getSet.js';

/** Backend/server hosts public catalog reads and protected MCP business endpoints. */
export const createApp = () => {
    const app = express();
    app.disable('x-powered-by');
    app.use(express.json({ limit: '32kb' }));
    app.get('/health', (_req, res) => res.json({ status: 'ok' }));
    // Public UI catalog only: no cookies, API key or MCP report policy.
    app.use(
        apiModule.visitor,
        listSignalsRouter,
        getSignalRouter,
        getSignalRevisionRouter,
        statisticsRouter,
        listSetsRouter,
        getSetRouter,
    );
    app.use(shareReviewRouter);
    app.use(meatbagAuthRouter);
    // Match reward endpoints before the broad owner authentication middleware.
    app.use(rewardsRouter);
    app.use(ownerAccountRouter);
    app.use(webRegistrationRouter);
    app.use(agentWebRouter);
    app.use(webReviewsRouter);
    app.use(webSecurityGrantRouter);
    app.use(reviewCiResultsRouter);
    app.use(publicSignalDiscussionsRouter);
    app.use(webSignalDiscussionsRouter);
    app.use(mcpApiBase, mcpRouter);
    return app;
};
