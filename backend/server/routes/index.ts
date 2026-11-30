import { Router } from 'express';
import type { RequestHandler } from 'express';

import { apiModule } from '@art/api';
import type { ApiModule } from '@art/api';

import { authenticateRequest } from '@auth/auth.middleware.js';

import { protectedAuthRoutes, publicAuthRoutes } from './auth';
import * as userRoutes from './user';
import * as visitorRoutes from './visitor';

export const masterRouter = Router();

const attachRoutes = (module: ApiModule, routes: Array<Router | RequestHandler>) => {
    masterRouter.use(apiModule[module], routes);
};

attachRoutes('auth', publicAuthRoutes);
attachRoutes('visitor', Object.values(visitorRoutes));

attachRoutes('auth', [authenticateRequest, ...protectedAuthRoutes]);
attachRoutes('user', [authenticateRequest, ...Object.values(userRoutes)]);
