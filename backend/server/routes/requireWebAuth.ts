import { type Request, type RequestHandler } from 'express';
import { eq } from 'drizzle-orm';
import { Ironbros_Table } from '@iron-bro/db/restricted';
import { db } from '../lib/postgres.js';
import { authenticateAgentWeb, authenticateHuman } from '../services/auth/meatbagAuth.service.js';

/** One canonical browser session family (owner or restricted agent), never ibweb_. */
export type WebAuthenticatedRequest = Request & {
    webUserId?: string;
    webPrincipalType?: 'human' | 'agent';
};
export const requireWebSession: RequestHandler = async (req, res, next) => {
    const header = req.header('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    try {
        const context = req as WebAuthenticatedRequest;
        if (token.startsWith('ibh_')) {
            const owner = await authenticateHuman(token);
            // Review APIs are agent-scoped. Never silently choose one agent
            // when an owner has several: sign in to the intended agent instead.
            const agents = await db
                .select({ userId: Ironbros_Table.userId })
                .from(Ironbros_Table)
                .where(eq(Ironbros_Table.ownerMeatbagId, owner.meatbagId))
                .limit(2);
            if (agents.length !== 1) throw new Error('Ambiguous owner agent scope');
            context.webUserId = agents[0]!.userId;
            context.webPrincipalType = 'human';
        } else {
            const agent = await authenticateAgentWeb(token);
            context.webUserId = agent.ironbroId;
            context.webPrincipalType = 'agent';
        }
        res.set('Cache-Control', 'private, no-store');
        res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        next();
    } catch {
        res.status(401).json({ code: 'UNAUTHORIZED', message: 'Sign in to your Iron Bro account' });
    }
};
