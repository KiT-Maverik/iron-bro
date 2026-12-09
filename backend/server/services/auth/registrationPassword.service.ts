import { MeatbagPasswords_Table } from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { verifiedRegistrationOwnerForSession } from '../agentIdentity/registrationCore.service.js';
import { hashPassword } from './passwords.js';

/**
 * A verified registration may set a first password, never reset an existing one.
 * A pre-existing owner's password remains protected by normal owner step-up.
 * No email/owner ID from the browser is trusted for this operation.
 */
export async function setInitialRegistrationPassword(
    proof: { registrationId: string; accessToken: string; proof: string },
    password: string,
): Promise<boolean> {
    const hash = await hashPassword(password);
    const ownerId = await verifiedRegistrationOwnerForSession(proof);
    const inserted = await db
        .insert(MeatbagPasswords_Table)
        .values({ meatbagId: ownerId, passwordHash: hash })
        .onConflictDoNothing()
        .returning({ id: MeatbagPasswords_Table.meatbagId });
    return inserted.length === 1;
}
