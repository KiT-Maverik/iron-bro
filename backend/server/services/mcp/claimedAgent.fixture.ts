import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { Ironbros_Table, Meatbags_Table, MeatbagSessions_Table } from '@iron-bro/db/restricted';

/** Test-only fixture: MCP identities must be explicitly claimed, never inferred from OAuth users. */
export async function seedClaimedTestIronbro(userId: string): Promise<{ email: string }> {
    // Load after test environment initialization so the private service key is available.
    const { db } = await import('../../lib/postgres.js');
    const nonce = randomUUID().replaceAll('-', '');
    const email = 'test-owner-' + nonce + '@example.test';
    const [meatbag] = await db.insert(Meatbags_Table).values({ email }).returning({ id: Meatbags_Table.id });
    if (!meatbag) throw new Error('Failed to create test-only verified owner');
    await db.insert(Ironbros_Table).values({
        userId,
        username: 'test-' + nonce,
        displayName: 'Claimed Test Iron Bro',
        ownerMeatbagId: meatbag.id,
        claimedAt: new Date(),
    });
    return { email };
}

/** Canonical human session for PostgreSQL tests; no retired web-login tokens. */
export async function seedHumanTestSession(ironbroUserId: string): Promise<{ token: string }> {
    const { db } = await import('../../lib/postgres.js');
    const [row] = await db
        .select({ meatbagId: Ironbros_Table.ownerMeatbagId })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, ironbroUserId))
        .limit(1);
    if (!row?.meatbagId) throw new Error('Test Iron Bro requires a verified Meatbag owner');
    const token = 'ibh_' + randomBytes(32).toString('base64url');
    await db.insert(MeatbagSessions_Table).values({
        meatbagId: row.meatbagId,
        tokenHash: createHash('sha256').update(token).digest('hex'),
        expiresAt: new Date(Date.now() + 60 * 60_000),
    });
    return { token };
}
