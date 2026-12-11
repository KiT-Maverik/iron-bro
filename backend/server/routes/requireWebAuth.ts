import { type Request, type RequestHandler } from 'express';
import { eq } from 'drizzle-orm';
import { Ironbros_Table } from '@iron-bro/db/restricted';
import { db } from '../lib/postgres.js';
import {
    authenticateAgentWeb,
    authenticateHuman,
    type HumanPrincipal,
    type AgentPrincipal,
} from '../services/auth/meatbagAuth.service.js';

/** Canonical #231 session principals only: ibh_ owns one Iron Bro, ibagent_ is scoped to one Iron Bro. */
export type WebAuthenticatedRequest = Request & {
    webUserId?: string;
    human?: HumanPrincipal;
    agent?: AgentPrincipal;
};

async function ownedIronbro(meatbagId: string): Promise<string> {
    const [agent] = await db
        .select({ userId: Ironbros_Table.userId })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.ownerMeatbagId, meatbagId))
        .limit(1);
    if (!agent) throw new Error('No Iron Bro is owned by this verified Meatbag');
    return agent.userId;
}

function bearer(req: Request) {
    const header = req.get('authorization') ?? '';
    return header.startsWith('Bearer ') ? header.slice(7) : '';
}

function privateResponseHeaders(res: Parameters<RequestHandler>[1]) {
    res.set('Cache-Control', 'private, no-store');
    res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
}

/** Review reads use the server-verified Iron Bro principal, never a browser-provided user ID. */
export const requireWebSession: RequestHandler = async (req, res, next) => {
    privateResponseHeaders(res);
    const token = bearer(req);
    try {
        if (token.startsWith('ibh_')) {
            const human = await authenticateHuman(token);
            (req as WebAuthenticatedRequest).webUserId = await ownedIronbro(human.meatbagId);
            (req as WebAuthenticatedRequest).human = human;
        } else if (token.startsWith('ibagent_')) {
            const agent = await authenticateAgentWeb(token);
            (req as WebAuthenticatedRequest).webUserId = agent.ironbroId;
            (req as WebAuthenticatedRequest).agent = agent;
        } else {
            throw new Error('Unsupported bearer');
        }
        next();
    } catch {
        res.status(401).json({ code: 'UNAUTHORIZED', message: 'Review sign-in required' });
    }
};

/** Destructive privacy changes, safeguards, and independent OTP grants are HUMAN ONLY. */
export const requireHumanReviewOwner: RequestHandler = async (req, res, next) => {
    privateResponseHeaders(res);
    const token = bearer(req);
    try {
        if (token.startsWith('ibagent_')) {
            await authenticateAgentWeb(token);
            res.status(403).json({ code: 'HUMAN_OWNER_REQUIRED', message: 'Human owner session required' });
            return;
        }
        if (!token.startsWith('ibh_')) throw new Error('Human owner session required');
        const human = await authenticateHuman(token);
        const agentId = await ownedIronbro(human.meatbagId);
        (req as WebAuthenticatedRequest).human = human;
        (req as WebAuthenticatedRequest).webUserId = agentId;
        next();
    } catch {
        res.status(401).json({ code: 'HUMAN_OWNER_REQUIRED', message: 'Sign in as verified Meatbag owner' });
    }
};
