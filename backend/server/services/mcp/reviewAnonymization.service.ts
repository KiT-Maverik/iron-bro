import { createHash, createHmac, randomBytes } from 'node:crypto';
import { createDatabaseClient } from '@iron-bro/db/restricted';
import { postgres, db } from '../../lib/postgres.js';
import { and, asc, eq, gt, inArray, isNotNull } from 'drizzle-orm';
import { Ironbros_Table, ReviewSessions_Table } from '@iron-bro/db/restricted';
import { McpHttpError } from './mcp.errors.js';
import type {
    WebAnonymizationPreference_Response,
    WebAnonymizationPreference_UpdateRequest,
} from '@iron-bro/contracts/api';

// pg.Pool.connect() overloads: the last overload is callback-based and returns
// void, so ReturnType<typeof connect> is NOT the Promise<PoolClient> overload.
type PgClient = NonNullable<Parameters<Parameters<typeof postgres.pool.connect>[0]>[1]>;
type ConsentResult = { authorizationToken: string; expiresAt: string };
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const denied = () => new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found or unavailable');
const retryable = (error: unknown) =>
    error instanceof Error && 'code' in error && (error.code === '40001' || error.code === '40P01');

function hmac(namespace: string, value: string): string {
    const secret = process.env.IRON_BRO_ANONYMIZATION_HMAC_KEY ?? '';
    if (Buffer.byteLength(secret) < 32)
        throw new McpHttpError(
            503,
            'ANONYMIZATION_NOT_CONFIGURED',
            'Privacy service is unavailable; contact an administrator.',
        );
    return createHmac('sha256', secret)
        .update(namespace + ':' + value)
        .digest('hex');
}
const sessionHash = (sessionId: string) => hmac('session', sessionId);
const intentHash = (userId: string, key: string) => hmac('manual', userId + ':' + key);

let externalLedger: ReturnType<typeof createDatabaseClient> | undefined;
export async function closeAnonymizationLedgerConnection() {
    const current = externalLedger;
    externalLedger = undefined;
    if (current) await current.close();
}
/**
 * This MUST be an independently backed up PostgreSQL cluster outside the main
 * application's PITR/restore domain. No startup DDL: provision it separately.
 */
function ledger() {
    const connectionString = process.env.IRON_BRO_ANONYMIZATION_LEDGER_URL;
    if (process.env.IRON_BRO_ANONYMIZATION_ENABLED !== '1' || !connectionString)
        throw new McpHttpError(
            503,
            'ANONYMIZATION_LEDGER_UNAVAILABLE',
            'Irreversible anonymization is disabled until a durable independent restore ledger is configured.',
        );
    return (externalLedger ??= createDatabaseClient({
        connectionString,
        pool: { max: 2, statement_timeout: 10000, connectionTimeoutMillis: 5000 },
    }));
}
async function durableTombstone(reviewSessionId: string) {
    try {
        await ledger().pool.query(
            'INSERT INTO ironbro_anonymization_tombstones (session_hash) VALUES ($1) ON CONFLICT DO NOTHING',
            [sessionHash(reviewSessionId)],
        );
    } catch {
        // Never delete originals when the out-of-band tombstone cannot be made durable.
        throw new McpHttpError(
            503,
            'ANONYMIZATION_LEDGER_UNAVAILABLE',
            'The restore ledger is unavailable. No review records were deleted; retry later.',
        );
    }
}

/** Create a capability only AFTER a verified human one-time OTP in a web session. */
export async function issueReviewAnonymizationConsent(
    reviewSessionId: string,
    userId: string,
    verifiedHumanOwnerId: string,
): Promise<ConsentResult> {
    const [row] = (
        await postgres.pool.query<{ status: string; human_owner_id: string | null }>(
            `SELECT r.status, i.owner_meatbag_id AS human_owner_id FROM review_sessions r
         JOIN ironbros i ON i.user_id=r.user_id WHERE r.id=$1 AND r.user_id=$2`,
            [reviewSessionId, userId],
        )
    ).rows;
    if (!row) throw denied();
    if (!row.human_owner_id || row.human_owner_id !== verifiedHumanOwnerId)
        throw new McpHttpError(
            403,
            'HUMAN_OWNER_CHANGED',
            'Verified owner changed before irreversible consent was issued. Authenticate and confirm again.',
        );
    if (row.status === 'open')
        throw new McpHttpError(
            409,
            'REVIEW_NOT_CLOSED',
            'Close the review with close_review before authorizing irreversible anonymization.',
        );
    // Configuration preflight before minting a one-use capability.
    ledger();
    const authorizationToken = 'ibanon_' + randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + 5 * 60_000);
    await postgres.pool.query(
        'INSERT INTO review_anonymization_consents(token_hash,user_id,review_session_id,expires_at,human_owner_id) VALUES ($1,$2,$3,$4,$5)',
        [hash(authorizationToken), userId, reviewSessionId, expiresAt, verifiedHumanOwnerId],
    );
    return { authorizationToken, expiresAt: expiresAt.toISOString() };
}

/**
 * One transaction moves only whitelist columns. No owner/session/issuance
 * receipt/model/project field survives in the anonymous fact table.
 * The outer transaction locks the session; repeated deliveries remain separate.
 */
async function detachChecks(client: PgClient, reviewSessionId: string) {
    await client.query(
        `INSERT INTO anonymous_review_checks (
        signal_id,signal_revision_id,check_status,finding,user_verdict,
        agent_suggested_verdict,fix_status,signal_feedback,human_validation,
        served_on,checked_on,reported_on
    )
    SELECT c.signal_id,c.signal_revision_id,c.check_status,c.finding,c.user_verdict,
        c.agent_suggested_verdict,c.fix_status,c.signal_feedback,c.human_validation,
        c.served_on,c.checked_on,c.reported_on
    FROM review_checks c
    JOIN signal_deliveries d ON d.id=c.signal_delivery_id
    WHERE d.review_session_id=$1`,
        [reviewSessionId],
    );
    // Cascading FKs remove checks, deliveries, owner-key receipts, assignment,
    // selection, lifecycle intents, review-local aggregates, CI credentials,
    // consent capabilities and session share tokens. No global totals change.
    const removed = await client.query('DELETE FROM review_sessions WHERE id=$1', [reviewSessionId]);
    if (removed.rowCount !== 1) throw new Error('Anonymization invariant: session disappeared');
}

async function transaction<T>(operation: (client: PgClient) => Promise<T>): Promise<T> {
    for (let retry = 0; retry < 4; retry++) {
        const client = await postgres.pool.connect();
        try {
            await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
            await client.query("SET LOCAL statement_timeout = '60000ms'");
            const output = await operation(client);
            await client.query('COMMIT');
            return output;
        } catch (error) {
            await client.query('ROLLBACK').catch(() => undefined);
            if (retryable(error) && retry < 3) continue;
            throw error;
        } finally {
            client.release();
        }
    }
    throw new McpHttpError(503, 'ANONYMIZATION_RETRY', 'Database contention; retry with the same idempotencyKey.');
}

/**
 * Human consent is an independent browser OTP, never a model-generated confirm
 * flag. Replay receipts contain only keyed hashes and expire operationally.
 */
export async function anonymizeReviewSession(
    input: { reviewSessionId: string; idempotencyKey: string; authorizationToken?: string },
    userId: string,
): Promise<{ status: 'anonymized' }> {
    const intent = intentHash(userId, input.idempotencyKey);
    const target = sessionHash(input.reviewSessionId);
    return transaction(async (client) => {
        const receipt = await client.query<{ session_hash: string }>(
            'SELECT session_hash FROM review_anonymization_receipts WHERE intent_hash=$1',
            [intent],
        );
        if (receipt.rows.length) {
            if (receipt.rows[0]!.session_hash !== target)
                throw new McpHttpError(
                    409,
                    'IDEMPOTENCY_CONFLICT',
                    'This idempotencyKey was used for another review. Start a new deliberate request.',
                );
            return { status: 'anonymized' } as const;
        }
        const locked = await client.query<{ status: string }>(
            'SELECT status FROM review_sessions WHERE id=$1 AND user_id=$2 FOR UPDATE',
            [input.reviewSessionId, userId],
        );
        if (!locked.rows.length) throw denied();
        if (locked.rows[0]!.status === 'open')
            throw new McpHttpError(
                409,
                'REVIEW_NOT_CLOSED',
                'Only completed or cancelled reviews can be anonymized. Call close_review first.',
            );
        if (!input.authorizationToken)
            throw new McpHttpError(
                403,
                'HUMAN_CONSENT_REQUIRED',
                'The human owner must independently confirm anonymization by email at /reviews/anonymize?reviewSessionId=' +
                    input.reviewSessionId +
                    '; then paste the one-use authorizationToken.',
            );
        const consent = await client.query(
            `SELECT c.token_hash FROM review_anonymization_consents c
             INNER JOIN ironbros i ON i.user_id=c.user_id AND i.owner_meatbag_id=c.human_owner_id
             WHERE c.token_hash=$1 AND c.user_id=$2 AND c.review_session_id=$3
               AND c.expires_at>now() FOR UPDATE OF c`,
            [hash(input.authorizationToken), userId, input.reviewSessionId],
        );
        if (!consent.rows.length)
            throw new McpHttpError(
                403,
                'HUMAN_CONSENT_INVALID',
                'Consent token is invalid, expired or already used. Request a fresh human email confirmation.',
            );
        await durableTombstone(input.reviewSessionId);
        await detachChecks(client, input.reviewSessionId);
        await client.query('INSERT INTO review_anonymization_receipts(intent_hash,session_hash) VALUES ($1,$2)', [
            intent,
            target,
        ]);
        return { status: 'anonymized' } as const;
    });
}

/** Deployed scheduler invokes this idempotent worker; multiple replicas skip locked rows. */
export async function anonymizeDueClosedReviews(max = 25): Promise<number> {
    ledger();
    // Both tables are operational aids, NOT the independent restore ledger.
    // Manual retries are supported for one week; old hashes are not retained
    // indefinitely. Consent capabilities themselves expire after five minutes.
    await postgres.pool.query('DELETE FROM review_anonymization_consents WHERE expires_at < now()');
    await postgres.pool.query("DELETE FROM review_anonymization_receipts WHERE created_at < now() - interval '7 days'");
    let total = 0;
    for (let index = 0; index < max; index++) {
        const didWork = await transaction(async (client) => {
            const eligible = await client.query<{ id: string }>(`
                SELECT id FROM review_sessions
                WHERE status IN ('completed','cancelled') AND anonymize_at <= now()
                ORDER BY anonymize_at,id LIMIT 1 FOR UPDATE SKIP LOCKED
            `);
            if (!eligible.rows.length) return false;
            const id = eligible.rows[0]!.id;
            await durableTombstone(id);
            await detachChecks(client, id);
            return true;
        });
        if (!didWork) break;
        total++;
    }
    return total;
}

/**
 * REQUIRED startup gate for every enabled deployment, including restored PITR.
 * Compare only HMACs; the external ledger has no raw session IDs. Refuse startup
 * if any tombstone cannot be replayed before HTTP can expose restored raw data.
 */
export async function replayAnonymizationTombstones(): Promise<void> {
    if (process.env.IRON_BRO_ANONYMIZATION_ENABLED !== '1') return;
    ledger();
    let cursor = '00000000-0000-0000-0000-000000000000';
    while (true) {
        const rows = await postgres.pool.query<{ id: string }>(
            'SELECT id FROM review_sessions WHERE id>$1 ORDER BY id LIMIT 100',
            [cursor],
        );
        if (!rows.rows.length) break;
        const lookup = new Map(rows.rows.map(({ id }) => [sessionHash(id), id]));
        const found = await ledger().pool.query<{ session_hash: string }>(
            'SELECT session_hash FROM ironbro_anonymization_tombstones WHERE session_hash = ANY($1::text[])',
            [[...lookup.keys()]],
        );
        for (const item of found.rows) {
            const id = lookup.get(item.session_hash);
            if (!id) continue;
            await transaction(async (client) => {
                const locked = await client.query('SELECT id FROM review_sessions WHERE id=$1 FOR UPDATE', [id]);
                if (locked.rows.length) await detachChecks(client, id);
            });
        }
        cursor = rows.rows[rows.rows.length - 1]!.id;
    }
}

/** Never expose or accept a retention timer while its destructive worker is disabled. */
function requireOperationalAnonymization() {
    ledger();
    // Guard the same HMAC secret which the worker/replay needs to address tombstones.
    hmac('configuration-check', 'ready');
}

/** The already-merged #242 contract is the only public representation: null|hours. */
type DelayHours = WebAnonymizationPreference_UpdateRequest['autoAnonymizeAfterHours'];
const asHours = (delay: string): DelayHours => {
    switch (delay) {
        case '1h':
            return 1;
        case '4h':
            return 4;
        case '6h':
            return 6;
        case '8h':
            return 8;
        case '12h':
            return 12;
        case '24h':
            return 24;
        case '168h':
            return 168;
        case '720h':
            return 720;
        default:
            return null;
    }
};
const asStored = (hours: DelayHours) => (hours === null ? 'off' : hours + 'h');
type ScheduledReview = { id: string; name: string | null; status: 'completed' | 'cancelled'; anonymize_at: Date };
async function readUpcoming(client: PgClient, userId: string) {
    const rows = await client.query<ScheduledReview>(
        `
        SELECT id,name,status,anonymize_at
        FROM review_sessions WHERE user_id=$1
          AND status IN ('completed','cancelled')
          AND anonymize_at IS NOT NULL AND anonymize_at > now()
        ORDER BY anonymize_at,id LIMIT 50
    `,
        [userId],
    );
    return rows.rows.map((review) => ({
        reviewSessionId: review.id,
        name: review.name,
        status: review.status,
        anonymizeAt: review.anonymize_at.toISOString(),
    }));
}
export async function getAnonymizationPreference(userId: string): Promise<WebAnonymizationPreference_Response> {
    requireOperationalAnonymization();
    const client = await postgres.pool.connect();
    try {
        await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
        const row = await client.query<{ anonymization_delay: string; owner_meatbag_id: string | null }>(
            'SELECT anonymization_delay,owner_meatbag_id FROM ironbros WHERE user_id=$1',
            [userId],
        );
        if (!row.rows[0]?.owner_meatbag_id)
            throw new McpHttpError(
                403,
                'HUMAN_STEP_UP_UNAVAILABLE',
                'Claim this Iron Bro with a verified human owner to view private retention settings.',
            );
        const output: WebAnonymizationPreference_Response = {
            ironbroId: userId,
            autoAnonymizeAfterHours: asHours(row.rows[0].anonymization_delay),
            upcomingClosedReviews: await readUpcoming(client, userId),
        };
        await client.query('COMMIT');
        return output;
    } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw error;
    } finally {
        client.release();
    }
}
/** Keep preference mutation and auto-revoke scope consumption in one transaction. */
export async function updateAnonymizationPreference(
    userId: string,
    input: WebAnonymizationPreference_UpdateRequest,
    verifiedHumanOwnerId: string,
    transaction?: Transaction,
): Promise<WebAnonymizationPreference_Response> {
    requireOperationalAnonymization();
    const execute = async (tx: Transaction): Promise<WebAnonymizationPreference_Response> => {
        const [owner] = await tx
            .select({
                ownerMeatbagId: Ironbros_Table.ownerMeatbagId,
                anonymizationDelay: Ironbros_Table.anonymizationDelay,
            })
            .from(Ironbros_Table)
            .where(eq(Ironbros_Table.userId, userId))
            .for('update')
            .limit(1);
        if (!owner?.ownerMeatbagId || owner.ownerMeatbagId !== verifiedHumanOwnerId)
            throw new McpHttpError(
                403,
                'HUMAN_OWNER_CHANGED',
                'Human owner changed or claim unavailable; authenticate and request fresh verification.',
            );
        if (asHours(owner.anonymizationDelay) !== input.expectedAutoAnonymizeAfterHours)
            throw new McpHttpError(
                409,
                'ANONYMIZATION_POLICY_CONFLICT',
                'Preference changed; reload Privacy settings before requesting a new confirmation.',
            );
        await tx
            .update(Ironbros_Table)
            .set({
                anonymizationDelay: asStored(
                    input.autoAnonymizeAfterHours,
                ) as typeof Ironbros_Table.$inferSelect.anonymizationDelay,
            })
            .where(and(eq(Ironbros_Table.userId, userId), eq(Ironbros_Table.ownerMeatbagId, verifiedHumanOwnerId)));
        const upcoming = await tx
            .select({
                id: ReviewSessions_Table.id,
                name: ReviewSessions_Table.name,
                status: ReviewSessions_Table.status,
                anonymizeAt: ReviewSessions_Table.anonymizeAt,
            })
            .from(ReviewSessions_Table)
            .where(
                and(
                    eq(ReviewSessions_Table.userId, userId),
                    inArray(ReviewSessions_Table.status, ['completed', 'cancelled']),
                    isNotNull(ReviewSessions_Table.anonymizeAt),
                    gt(ReviewSessions_Table.anonymizeAt, new Date()),
                ),
            )
            .orderBy(asc(ReviewSessions_Table.anonymizeAt), asc(ReviewSessions_Table.id))
            .limit(50);
        return {
            ironbroId: userId,
            autoAnonymizeAfterHours: input.autoAnonymizeAfterHours,
            upcomingClosedReviews: upcoming.map((review) => ({
                reviewSessionId: review.id,
                name: review.name,
                status: review.status as 'completed' | 'cancelled',
                anonymizeAt: review.anonymizeAt!.toISOString(),
            })),
        };
    };
    return transaction ? execute(transaction) : db.transaction(execute);
}
