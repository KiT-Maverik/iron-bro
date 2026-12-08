import { randomUUID } from 'node:crypto';
import { Ironbros_Table, Meatbags_Table } from '@iron-bro/db/restricted';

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
