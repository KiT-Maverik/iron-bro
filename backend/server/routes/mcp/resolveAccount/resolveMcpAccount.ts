import { Router } from 'express';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { Users_Table } from '@iron-bro/db/restricted';
import { db } from '../../../lib/postgres.js';
import { authenticateMcpService } from '../authenticateMcp.js';

/**
 * Trusted service-to-service account mapping, NOT a public OIDC login endpoint.
 * Only the authenticated MCP host can call it after verifying the signed
 * bearer token. Never accept a client-selected UUID or create a paid tier.
 */
export const resolveMcpAccountRouter = Router();
const inputSchema = z
    .object({
        issuer: z.url(),
        subject: z.string().min(1).max(512),
    })
    .strict();

resolveMcpAccountRouter.post('/auth/resolve', authenticateMcpService, async (req, res) => {
    const input = inputSchema.safeParse(req.body);
    if (!input.success) {
        res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid identity mapping request' });
        return;
    }
    const allowedIssuer = process.env.IRON_BRO_MCP_OIDC_ISSUER;
    if (!allowedIssuer || !allowedIssuer.startsWith('https://')) {
        res.status(503).json({ code: 'SERVICE_NOT_CONFIGURED', message: 'Identity provider is not configured' });
        return;
    }
    if (input.data.issuer !== allowedIssuer) {
        res.status(403).json({ code: 'UNAUTHORIZED', message: 'Identity provider is not authorized' });
        return;
    }

    try {
        // The (issuer, subject) unique index makes concurrent first-login
        // provisioning idempotent, without generating shadow user IDs.
        const [created] = await db
            .insert(Users_Table)
            .values({ authIssuer: input.data.issuer, authSubject: input.data.subject })
            .onConflictDoNothing({ target: [Users_Table.authIssuer, Users_Table.authSubject] })
            .returning({ id: Users_Table.id });
        const [existing] = created
            ? [created]
            : await db
                  .select({ id: Users_Table.id })
                  .from(Users_Table)
                  .where(
                      and(
                          eq(Users_Table.authIssuer, input.data.issuer),
                          eq(Users_Table.authSubject, input.data.subject),
                      ),
                  )
                  .limit(1);
        if (!existing) throw Error('Account mapping not available');
        res.setHeader('Cache-Control', 'no-store');
        res.json({ userId: existing.id });
    } catch {
        // No issuer, subject, SQL details or user-existence hints in responses or logs.
        res.status(503).json({ code: 'IDENTITY_UNAVAILABLE', message: 'Identity service unavailable' });
    }
});
