import { Router } from 'express';
import { authenticateMcp } from './authenticateMcp.js';
import { getSignalsRouter } from './getSignals/getSignals.js';
import { getSignalsPremiumRouter } from './getSignalsPremium/getSignalsPremium.js';
import { reportRouter } from './report/report.js';
import { addSignalRouter } from './addSignal/addSignal.js';
import { getReporterProfileRouter } from './getReporterProfile/getReporterProfile.js';
import { createReporterProfileRouter } from './createReporterProfile/createReporterProfile.js';

/** Business routes are private to the trusted MCP service. */
export const mcpRouter = Router();
mcpRouter.use(authenticateMcp);
mcpRouter.use(getSignalsRouter, getSignalsPremiumRouter, reportRouter, addSignalRouter, getReporterProfileRouter, createReporterProfileRouter);
