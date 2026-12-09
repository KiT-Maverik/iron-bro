import { createHash, randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import {
    AgentCredentials_Table,
    AgentWebSessions_Table,
    Ironbros_Table,
    MeatbagSessions_Table,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';

/** TEST ONLY: bypass the separately tested email-login transport, not authentication.
 * Each token is a real random, SHA-256-hashed and expiring database session.
 */
export async function issueTestOwnerWebSession(ironbroId: string) {
    const [ironbro] = await db
        .select({ meatbagId: Ironbros_Table.ownerMeatbagId })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, ironbroId))
        .limit(1);
    if (!ironbro?.meatbagId) throw new Error('Test owner requires a claimed agent and verified Meatbag');
    const token = 'ibh_' + randomBytes(32).toString('base64url');
    await db.insert(MeatbagSessions_Table).values({
        meatbagId: ironbro.meatbagId,
        tokenHash: createHash('sha256').update(token).digest('hex'),
        expiresAt: new Date(Date.now() + 60 * 60_000),
    });
    return { token };
}

/** TEST ONLY: create an agent-scoped web credential without any human principal. */
export async function issueTestAgentWebSession(ironbroId: string) {
    const key = 'ibak_' + randomBytes(32).toString('base64url');
    const [credential] = await db
        .insert(AgentCredentials_Table)
        .values({
            userId: ironbroId,
            keyHash: createHash('sha256').update(key).digest('hex'),
            keyPrefix: key.slice(0, 16),
            scopes: ['ironbro:mcp'],
        })
        .returning({ id: AgentCredentials_Table.id });
    if (!credential) throw new Error('Failed to issue test agent credential');
    const token = 'ibagent_' + randomBytes(32).toString('base64url');
    await db.insert(AgentWebSessions_Table).values({
        ironbroId,
        credentialId: credential.id,
        tokenHash: createHash('sha256').update(token).digest('hex'),
        expiresAt: new Date(Date.now() + 60 * 60_000),
    });
    return { token };
}
