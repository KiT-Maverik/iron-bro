import { type Request, type RequestHandler } from 'express';
import type { OwnerSuperuserScope } from '@iron-bro/db/safe';
import {
    authenticateAgentWeb,
    authenticateHuman,
    requireRecentOwnerStepup,
    type AgentPrincipal,
    type HumanPrincipal,
} from '../services/auth/meatbagAuth.service.js';

export type HumanAuthenticatedRequest = Request & { human?: HumanPrincipal };
export type AgentAuthenticatedRequest = Request & { agent?: AgentPrincipal };
export const getSessionBearer = (req: Request) => {
    const raw = req.get('authorization') ?? '';
    return raw.startsWith('Bearer ') ? raw.slice(7) : '';
};

/** Owner-only backend guard. Agent/legacy ibweb_ credentials cannot satisfy it. */
export const requireHumanOwner: RequestHandler = async (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    try {
        (req as HumanAuthenticatedRequest).human = await authenticateHuman(getSessionBearer(req));
        next();
    } catch {
        res.status(401).json({ code: 'HUMAN_OWNER_REQUIRED', message: 'Sign in with verified email' });
    }
};

/** Only the agent encoded in the server-side session may be addressed. */
export const requireAgentScope: RequestHandler = async (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    try {
        (req as AgentAuthenticatedRequest).agent = await authenticateAgentWeb(getSessionBearer(req));
        next();
    } catch {
        res.status(401).json({ code: 'AGENT_SCOPE_REQUIRED', message: 'Agent sign-in required' });
    }
};

export const requireOwnerSuperuserScopeMiddleware =
    (scope: OwnerSuperuserScope): RequestHandler =>
    (req, res, next) => {
        try {
            const owner = (req as HumanAuthenticatedRequest).human;
            if (!owner) throw new Error('Human authentication was not checked');
            requireRecentOwnerStepup(owner, scope);
            next();
        } catch {
            res.status(403).json({ code: 'OWNER_STEPUP_REQUIRED', message: 'Fresh email confirmation required' });
        }
    };
