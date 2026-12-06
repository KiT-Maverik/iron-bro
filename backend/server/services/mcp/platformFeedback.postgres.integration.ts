import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { and, eq } from 'drizzle-orm';
import { PlatformFeedback_Table, ReporterProfiles_Table, Users_Table } from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { submitPlatformFeedback } from './platformFeedback.service.js';

if (!process.env.DATABASE_URL) throw new Error('Postgres integration tests require DATABASE_URL');

let userId: string;
let rateUserId: string;

const payload = (message: string, idempotencyKey = randomUUID()) => ({
    type: 'bug' as const,
    message,
    idempotencyKey,
});
const isError = (code: string) => (error: unknown) => error instanceof McpHttpError && error.code === code;

before(async () => {
    const users = await db
        .insert(Users_Table)
        .values([0, 1].map(() => ({ authIssuer: 'platform-feedback-integration', authSubject: randomUUID() })))
        .returning({ id: Users_Table.id });
    [userId, rateUserId] = users.map((user) => user.id);
});

after(async () => {
    await closeDatabaseConnection();
});

test('feedback stores account-owned private text without publishing or requiring a review', async () => {
    const input = payload('The Iron Bro MCP list unexpectedly omitted an available tool.');
    const first = await submitPlatformFeedback(input, userId);
    assert.equal(first.status, 'accepted');
    assert.equal(first.deduplicated, false);

    const [row] = await db.select().from(PlatformFeedback_Table).where(eq(PlatformFeedback_Table.id, first.feedbackId));
    assert.equal(row.userId, userId);
    assert.equal(row.reporterProfileUserId, null);
    assert.equal(row.message, input.message);
    assert.equal(row.type, 'bug');
    assert.equal(row.status, 'new');

    const retry = await submitPlatformFeedback(input, userId);
    assert.deepEqual(retry, { ...first, deduplicated: true });
    const dedup = await submitPlatformFeedback(payload(input.message), userId);
    assert.deepEqual(dedup, { ...first, deduplicated: true });

    const [count] = await db
        .select({ total: PlatformFeedback_Table.id })
        .from(PlatformFeedback_Table)
        .where(and(eq(PlatformFeedback_Table.userId, userId), eq(PlatformFeedback_Table.message, input.message)));
    assert.equal(count?.total, first.feedbackId);
    await assert.rejects(
        submitPlatformFeedback(
            { ...input, message: 'This is a different platform behavior and needs a fresh key.' },
            userId,
        ),
        isError('IDEMPOTENCY_KEY_REUSED'),
    );
});

test('existing contributor profile is linked only to the same authenticated account', async () => {
    await db.insert(ReporterProfiles_Table).values({
        userId,
        firstName: 'Integration',
        lastName: 'Reporter',
        linkedinId: 'integration-feedback',
        showOnLeaderboard: false,
    });
    const result = await submitPlatformFeedback(
        { ...payload('The platform documentation has a confusing sentence.'), type: 'problem' as const },
        userId,
    );
    const [row] = await db
        .select()
        .from(PlatformFeedback_Table)
        .where(eq(PlatformFeedback_Table.id, result.feedbackId));
    assert.equal(row.reporterProfileUserId, userId);
});

test('concurrent submissions are serialized and limited to five new reports per hour', async () => {
    const results = await Promise.allSettled(
        Array.from({ length: 7 }, (_, index) =>
            submitPlatformFeedback(
                payload(`The Iron Bro platform has independent feedback issue number ${index + 1}.`),
                rateUserId,
            ),
        ),
    );
    assert.equal(results.filter((result) => result.status === 'fulfilled').length, 5);
    const rejected = results.filter((result) => result.status === 'rejected');
    assert.equal(rejected.length, 2);
    for (const entry of rejected) {
        if (entry.status === 'rejected') assert.equal(isError('FEEDBACK_RATE_LIMITED')(entry.reason), true);
    }
    const rows = await db.select().from(PlatformFeedback_Table).where(eq(PlatformFeedback_Table.userId, rateUserId));
    assert.equal(rows.length, 5);
});

test('sensitive feedback is rejected without persisting it or echoing raw content', async () => {
    for (const sensitive of [
        'The tool output includes alice@example.com, which is private.',
        'The tool unexpectedly displayed src/private/secret-file.ts.',
        'The error leaked a direct https://private.example.test/secret link.',
        'The model returned mcp__Internal__get_token in an internal trace.',
    ]) {
        await assert.rejects(
            submitPlatformFeedback(payload(sensitive), userId),
            (error: unknown) =>
                error instanceof McpHttpError &&
                error.code === 'SENSITIVE_CONTENT' &&
                !error.message.includes(sensitive),
        );
        const matching = await db
            .select({ id: PlatformFeedback_Table.id })
            .from(PlatformFeedback_Table)
            .where(eq(PlatformFeedback_Table.message, sensitive));
        assert.equal(matching.length, 0);
    }
});

test('public MCP names can be mentioned in platform feedback', async () => {
    const message = 'The public get_signals tool returns an unclear warning.';
    const accepted = await submitPlatformFeedback(payload(message), userId);
    assert.equal(accepted.status, 'accepted');
    const [record] = await db
        .select({ message: PlatformFeedback_Table.message })
        .from(PlatformFeedback_Table)
        .where(eq(PlatformFeedback_Table.id, accepted.feedbackId));
    assert.equal(record?.message, message);
});

test('unknown users and obvious credentials are rejected', async () => {
    await assert.rejects(
        submitPlatformFeedback(payload('A reproducible Iron Bro error occurred.'), randomUUID()),
        isError('UNKNOWN_USER'),
    );
    await assert.rejects(
        submitPlatformFeedback(payload('The log accidentally includes -----BEGIN PRIVATE KEY-----.'), userId),
        isError('SENSITIVE_CONTENT'),
    );
});
