import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { and, eq, gt, isNull, lte, lt, sql } from 'drizzle-orm';
import { MeatbagAuthMailOutbox_Table, MeatbagLoginOtps_Table } from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
const MAX_ATTEMPTS = 3;

function encryptionKey(): Buffer {
    const encoded = process.env.IRON_BRO_AUTH_MAIL_KEY ?? '';
    const key = Buffer.from(encoded, 'base64url');
    if (key.length !== 32 || key.toString('base64url') !== encoded)
        throw new McpHttpError(503, 'AUTH_NOT_CONFIGURED', 'Authentication unavailable');
    return key;
}

function encrypt(message: string) {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
    const encrypted = Buffer.concat([cipher.update(message, 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
}
function decrypt(raw: string): { email: string; code: string } {
    const value = Buffer.from(raw, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), value.subarray(0, 12));
    decipher.setAuthTag(value.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(value.subarray(28)), decipher.final()]).toString());
}

/** Called in the same transaction as challenge creation; network I/O is not on the HTTP request path. */
export async function queueAuthEmail(
    tx: Transaction,
    challengeId: string,
    meatbagId: string | null,
    email: string,
    code: string,
    expiresAt: Date,
) {
    await tx.insert(MeatbagAuthMailOutbox_Table).values({
        challengeId,
        meatbagId,
        expiresAt,
        // Even unknown addresses perform identical authenticated encryption and one insert.
        encryptedMessage: encrypt(JSON.stringify({ email: meatbagId ? email : 'unknown@invalid.invalid', code })),
    });
}

/** Crash-safe at-least-once sender. Lease prevents concurrent workers from sending the same OTP. */
export async function dispatchPendingAuthMail(): Promise<number> {
    const providerKey = process.env.IRON_BRO_RESEND_API_KEY;
    const sender = process.env.IRON_BRO_EMAIL_FROM;
    if (!providerKey || !sender) throw new Error('Auth mail transport not configured');
    // Lease one job under row lock; never hold DB transactions during provider I/O.
    const job = await db.transaction(async (tx) => {
        const [pending] = await tx
            .select({
                challengeId: MeatbagAuthMailOutbox_Table.challengeId,
                encryptedMessage: MeatbagAuthMailOutbox_Table.encryptedMessage,
                attempts: MeatbagAuthMailOutbox_Table.attempts,
            })
            .from(MeatbagAuthMailOutbox_Table)
            .innerJoin(
                MeatbagLoginOtps_Table,
                eq(MeatbagAuthMailOutbox_Table.challengeId, MeatbagLoginOtps_Table.id),
            )
            .where(
                and(
                    sql`${MeatbagAuthMailOutbox_Table.meatbagId} IS NOT NULL`,
                    isNull(MeatbagLoginOtps_Table.consumedAt),
                    gt(MeatbagLoginOtps_Table.expiresAt, new Date()),
                    isNull(MeatbagAuthMailOutbox_Table.sentAt),
                    gt(MeatbagAuthMailOutbox_Table.expiresAt, new Date()),
                    lte(MeatbagAuthMailOutbox_Table.nextAttemptAt, new Date()),
                    lte(MeatbagAuthMailOutbox_Table.leaseUntil, new Date()),
                    lt(MeatbagAuthMailOutbox_Table.attempts, MAX_ATTEMPTS),
                ),
            )
            .orderBy(MeatbagAuthMailOutbox_Table.nextAttemptAt)
            .for('update', { skipLocked: true })
            .limit(1);
        if (!pending) return null;
        await tx
            .update(MeatbagAuthMailOutbox_Table)
            .set({
                leaseUntil: new Date(Date.now() + 20_000),
            })
            .where(eq(MeatbagAuthMailOutbox_Table.challengeId, pending.challengeId));
        return pending;
    });
    if (!job) return 0;
    let sent = false;
    try {
        const { email, code } = decrypt(job.encryptedMessage);
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(5000),
            headers: {
                authorization: 'Bearer ' + providerKey,
                'content-type': 'application/json',
                // Provider retries use the same idempotency key where supported.
                'idempotency-key': 'ironbro-otp-' + job.challengeId,
            },
            body: JSON.stringify({
                from: sender,
                to: [email],
                subject: 'Your Iron Bro sign-in code',
                text:
                    'Your eight-digit Iron Bro code is ' +
                    code +
                    '. It expires in five minutes. If you did not request this, ignore this message.',
            }),
        });
        sent = response.ok;
    } catch {
        // Nothing identifying or secret goes to logs.
    }
    await db.transaction(async (tx) => {
        const [current] = await tx
            .select({
                consumedAt: MeatbagLoginOtps_Table.consumedAt,
            })
            .from(MeatbagLoginOtps_Table)
            .where(eq(MeatbagLoginOtps_Table.id, job.challengeId))
            .limit(1);
        const attempts = job.attempts + 1;
        await tx
            .update(MeatbagAuthMailOutbox_Table)
            .set({
                attempts,
                sentAt: sent ? new Date() : null,
                nextAttemptAt: new Date(Date.now() + (sent ? 0 : 10_000 * attempts)),
                leaseUntil: new Date(),
            })
            .where(eq(MeatbagAuthMailOutbox_Table.challengeId, job.challengeId));
        if (!sent && attempts >= MAX_ATTEMPTS && current && !current.consumedAt) {
            await tx
                .update(MeatbagLoginOtps_Table)
                .set({ consumedAt: new Date() })
                .where(eq(MeatbagLoginOtps_Table.id, job.challengeId));
        }
    });
    return 1;
}
