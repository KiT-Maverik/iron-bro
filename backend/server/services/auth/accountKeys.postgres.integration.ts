import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { and, eq } from 'drizzle-orm';
import {
    AccountKeyActions_Table,
    AgentCredentials_Table,
    AgentWebSessions_Table,
    Ironbros_Table,
    Meatbags_Table,
    MeatbagSessions_Table,
    ReviewSessions_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { ownerAccountRouter } from '../../routes/ownerAccount.js';
import { verifyAgentKey } from '../agentIdentity/agentIdentity.service.js';
import { signInAgentKey, authenticateAgentWeb } from './meatbagAuth.service.js';
import {
    acknowledgeOwnedKey,
    listOwnedIronbros,
    listOwnedKeys,
    listOwnedReviews,
    mutateOwnedKey,
    renameOwnedKey,
    purgeAccountKeyReceipts,
    purgeRevokedAgentCredentials,
    REVOKED_CREDENTIAL_RETENTION_MS,
} from './accountKeys.service.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Account integration requires a disposable DATABASE_URL');
process.env.IRON_BRO_AUTH_MAIL_KEY = randomBytes(32).toString('base64url');

const created: { ownerId: string; userId: string }[] = [];
const sha = (v: string) => createHash('sha256').update(v).digest('hex');
async function makeIdentity() {
    const email = 'account-' + randomBytes(6).toString('hex') + '@example.test';
    const [owner] = await db.insert(Meatbags_Table).values({ email }).returning({ id: Meatbags_Table.id });
    const [user] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    await db.insert(Ironbros_Table).values({
        userId: user.id,
        alias: 'ac-' + randomBytes(5).toString('hex'),
        displayName: 'Account Test Iron Bro',
        ownerMeatbagId: owner.id,
        claimedAt: new Date(),
    });
    created.push({ ownerId: owner.id, userId: user.id });
    return { ownerId: owner.id, userId: user.id };
}
async function makeSession(ownerId: string, recentlyVerified: boolean, scopes: string[] = ['api-key:manage'], singleUse = false) {
    const token = 'ibh_' + randomBytes(32).toString('base64url');
    await db.insert(MeatbagSessions_Table).values({
        meatbagId: ownerId,
        tokenHash: sha(token),
        expiresAt: new Date(Date.now() + 24 * 60 * 60_000),
        stepupAt: recentlyVerified ? new Date() : null,
        stepupScopes: recentlyVerified ? scopes : [],
        singleUse,
    });
    return token;
}
after(async () => {
    for (const item of created.reverse()) {
        await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.userId, item.userId));
        await db.delete(AccountKeyActions_Table).where(eq(AccountKeyActions_Table.ownerMeatbagId, item.ownerId));
        await db.delete(Ironbros_Table).where(eq(Ironbros_Table.userId, item.userId));
        await db.delete(Users_Table).where(eq(Users_Table.id, item.userId));
        await db.delete(Meatbags_Table).where(eq(Meatbags_Table.id, item.ownerId));
    }
    await closeDatabaseConnection();
});
test('only human owner sees owned agents, review history and key metadata', async () => {
    const a = await makeIdentity();
    const b = await makeIdentity();
    const token = await makeSession(a.ownerId, true);
    const agentKey = 'ibak_' + randomBytes(32).toString('base64url');
    await db.insert(AgentCredentials_Table).values({
        userId: a.userId,
        keyHash: sha(agentKey),
        keyPrefix: agentKey.slice(0, 13),
        scopes: ['ironbro:mcp'],
    });
    const agentSession = await signInAgentKey(agentKey);
    const [ownedReview] = await db
        .insert(ReviewSessions_Table)
        .values({
            userId: a.userId,
            name: 'Owned review',
            createdTier: 'premium',
            visibility: 'private',
            selectionSnapshot: {},
        })
        .returning({ id: ReviewSessions_Table.id });
    const [foreignReview] = await db
        .insert(ReviewSessions_Table)
        .values({
            userId: b.userId,
            name: 'Private foreign review',
            createdTier: 'premium',
            visibility: 'private',
            selectionSnapshot: {},
        })
        .returning({ id: ReviewSessions_Table.id });
    const server = express().use(express.json()).use(ownerAccountRouter);
    const own = await supertest(server)
        .get('/api/web/owner/ironbros')
        .set('authorization', 'Bearer ' + token);
    assert.equal(own.status, 200);
    assert.ok(own.body.ironbros.some((agent: { ironbroId: string }) => agent.ironbroId === a.userId));
    assert.ok(!own.body.ironbros.some((agent: { ironbroId: string }) => agent.ironbroId === b.userId));
    const reviews = await supertest(server)
        .get('/api/web/owner/reviews')
        .set('authorization', 'Bearer ' + token);
    assert.equal(reviews.status, 200);
    assert.ok(JSON.stringify(reviews.body).includes(ownedReview.id));
    assert.ok(!JSON.stringify(reviews.body).includes(foreignReview.id));
    const hidden = await supertest(server)
        .get('/api/web/owner/reviews/' + foreignReview.id)
        .set('authorization', 'Bearer ' + token);
    assert.equal(hidden.status, 404);
    const denied = await supertest(server)
        .get('/api/web/owner/keys?ironbroId=' + b.userId)
        .set('authorization', 'Bearer ' + token);
    assert.equal(denied.status, 404);
    const agentDenied = await supertest(server)
        .get('/api/web/owner/ironbros')
        .set('authorization', 'Bearer ' + agentSession.token);
    assert.equal(agentDenied.status, 401, 'Agent web session must not grant owner-wide access');
    const keyMetadata = await supertest(server)
        .get('/api/web/owner/keys')
        .set('authorization', 'Bearer ' + token);
    assert.equal(keyMetadata.status, 200);
    assert.ok(!JSON.stringify(keyMetadata.body).includes(agentKey));
    assert.ok(!JSON.stringify(keyMetadata.body).includes(sha(agentKey)));
    assert.equal(keyMetadata.headers['cache-control'], 'private, no-store');
    assert.deepEqual(
        Object.keys(keyMetadata.body.keys[0]).sort(),
        ['id', 'ironbroId', 'label', 'createdAt', 'expiresAt', 'revokedAt'].sort(),
        'Owner key list must not return a key prefix, digest, or MCP scopes',
    );
});

test('fresh step-up gates key generation; replay and concurrent retries return same secret', async () => {
    const a = await makeIdentity();
    const stale = await makeSession(a.ownerId, false);
    const recent = await makeSession(a.ownerId, true);
    const server = express().use(express.json()).use(ownerAccountRouter);
    const idempotencyKey = randomUUID();
    const payload = { ironbroId: a.userId, idempotencyKey, label: 'Claude Code' };
    const forbidden = await supertest(server)
        .post('/api/web/owner/keys/generate')
        .set('authorization', 'Bearer ' + stale)
        .send(payload);
    assert.equal(forbidden.status, 403);
    const passwordOnly = await makeSession(a.ownerId, true, ['password:change']);
    const deniedScope = await supertest(server)
        .post('/api/web/owner/keys/generate')
        .set('authorization', 'Bearer ' + passwordOnly)
        .send({ ironbroId: a.userId, idempotencyKey: randomUUID(), label: 'Denied key' });
    assert.equal(deniedScope.status, 403, 'Email-verified password scope cannot generate API keys');
    const deniedRename = await supertest(server)
        .post('/api/web/owner/keys/rename')
        .set('authorization', 'Bearer ' + passwordOnly)
        .send({ ironbroId: a.userId, credentialId: randomUUID(), label: 'Unauthorized' });
    assert.equal(deniedRename.status, 403, 'Rename must require the same grouped superuser scope');
    for (const invalidLabel of ['   ', 'First line\nSecond line', 'x'.repeat(81)]) {
        const malformed = await supertest(server)
            .post('/api/web/owner/keys/generate')
            .set('authorization', 'Bearer ' + recent)
            .send({ ironbroId: a.userId, idempotencyKey: randomUUID(), label: invalidLabel });
        assert.equal(malformed.status, 400, 'Invalid names must fail before key creation');
    }
    const foreign = await makeIdentity();
    const foreignResult = await supertest(server)
        .post('/api/web/owner/keys/generate')
        .set('authorization', 'Bearer ' + recent)
        .send({ ironbroId: foreign.userId, idempotencyKey: randomUUID(), label: 'Foreign key' });
    assert.equal(foreignResult.status, 404);
    const results = await Promise.all([
        mutateOwnedKey(a.ownerId, 'generate', payload),
        mutateOwnedKey(a.ownerId, 'generate', payload),
    ]);
    assert.deepEqual(results[0], results[1]);
    await assert.rejects(
        mutateOwnedKey(a.ownerId, 'generate', { ...payload, label: 'Different request with reused UUID' }),
        (e: unknown) => e instanceof McpHttpError && e.code === 'IDEMPOTENCY_CONFLICT',
    );
    if (!('apiKey' in results[0])) throw new Error('Missing one-time credential');
    assert.match(results[0].apiKey, /^ibak_[A-Za-z0-9_-]{43}$/);
    assert.equal((await verifyAgentKey(results[0].apiKey)).ironbroId, a.userId);
    assert.equal((await listOwnedKeys(a.ownerId)).keys.length, 1);
    assert.equal((await listOwnedKeys(a.ownerId)).keys[0].label, 'Claude Code');
    await assert.rejects(
        mutateOwnedKey(a.ownerId, 'generate', { ironbroId: foreign.userId, idempotencyKey }),
        (e: unknown) => e instanceof McpHttpError && e.status === 404,
    );
    const [receipt] = await db
        .select()
        .from(AccountKeyActions_Table)
        .where(
            and(
                eq(AccountKeyActions_Table.ownerMeatbagId, a.ownerId),
                eq(AccountKeyActions_Table.idempotencyKey, idempotencyKey),
            ),
        );
    assert.ok(receipt.sealedKey);
    assert.ok(!receipt.sealedKey.includes(results[0].apiKey));
    const acknowledgedResponse = await supertest(server)
        .post('/api/web/owner/keys/ack')
        .set('authorization', 'Bearer ' + stale)
        .send({ credentialId: results[0].credentialId, idempotencyKey });
    assert.equal(acknowledgedResponse.status, 200, 'An owner can acknowledge without an elevated session');
    const acknowledged = await acknowledgeOwnedKey(a.ownerId, results[0].credentialId, idempotencyKey);
    assert.deepEqual(acknowledged, { acknowledged: true });
    await assert.rejects(
        mutateOwnedKey(a.ownerId, 'generate', payload),
        (e: unknown) => e instanceof McpHttpError && e.code === 'KEY_RECOVERY_UNAVAILABLE',
    );
});

test('rotation invalidates old MCP key and agent session atomically, revocation is monotonic', async () => {
    const a = await makeIdentity();
    const first = await mutateOwnedKey(a.ownerId, 'generate', {
        ironbroId: a.userId,
        idempotencyKey: randomUUID(),
        label: 'Cursor',
    });
    if (!('apiKey' in first)) throw new Error('Expected generated key');
    const agentSession = await signInAgentKey(first.apiKey);
    assert.equal((await authenticateAgentWeb(agentSession.token)).ironbroId, a.userId);
    const rotateInput = { ironbroId: a.userId, credentialId: first.credentialId, idempotencyKey: randomUUID() };
    const rotated = await mutateOwnedKey(a.ownerId, 'rotate', rotateInput);
    if (!('apiKey' in rotated)) throw new Error('Expected rotated key');
    assert.notEqual(first.apiKey, rotated.apiKey);
    const rotatedKeys = (await listOwnedKeys(a.ownerId)).keys;
    assert.ok(!rotatedKeys.some((key) => key.id === first.credentialId), 'Rotated credential is hidden');
    assert.equal(rotatedKeys.find((key) => key.id === rotated.credentialId)?.label, 'Cursor');
    assert.deepEqual(await renameOwnedKey(a.ownerId, a.userId, rotated.credentialId, 'Cursor workstation'), {
        renamed: true,
    });
    assert.equal(
        (await listOwnedKeys(a.ownerId)).keys.find((key) => key.id === rotated.credentialId)?.label,
        'Cursor workstation',
    );
    await assert.rejects(verifyAgentKey(first.apiKey));
    await assert.rejects(authenticateAgentWeb(agentSession.token));
    assert.equal((await verifyAgentKey(rotated.apiKey)).ironbroId, a.userId);
    assert.deepEqual(await mutateOwnedKey(a.ownerId, 'rotate', rotateInput), rotated);
    const unauthorized = await makeIdentity();
    await assert.rejects(
        renameOwnedKey(unauthorized.ownerId, a.userId, rotated.credentialId, 'Stolen'),
        (e: unknown) => e instanceof McpHttpError && e.status === 404,
    );
    const revokeInput = {
        ironbroId: a.userId,
        credentialId: rotated.credentialId,
        idempotencyKey: randomUUID(),
    };
    const revoked = await mutateOwnedKey(a.ownerId, 'revoke', revokeInput);
    assert.deepEqual(revoked, { revoked: true });
    assert.equal((await listOwnedKeys(a.ownerId)).keys.length, 0, 'Revoked credentials must be hidden');
    assert.deepEqual(
        await mutateOwnedKey(a.ownerId, 'revoke', revokeInput),
        { revoked: true },
        'An exact request retry must be idempotent',
    );
    await assert.rejects(
        mutateOwnedKey(a.ownerId, 'revoke', { ...revokeInput, idempotencyKey: randomUUID() }),
        (e: unknown) => e instanceof McpHttpError && e.code === 'KEY_ALREADY_REVOKED',
        'A new revoke targeting an obsolete key must not report success',
    );
    await assert.rejects(verifyAgentKey(rotated.apiKey));
    await assert.rejects(
        renameOwnedKey(a.ownerId, a.userId, rotated.credentialId, 'No rename after revocation'),
        (e: unknown) => e instanceof McpHttpError && e.status === 404,
    );
});

test('concurrent rename and rotate preserve an atomic label transition', async () => {
    const a = await makeIdentity();
    const first = await mutateOwnedKey(a.ownerId, 'generate', {
        ironbroId: a.userId,
        idempotencyKey: randomUUID(),
        label: 'Before rename',
    });
    if (!('credentialId' in first)) throw new Error('Expected generated key');
    const outcomes = await Promise.allSettled([
        renameOwnedKey(a.ownerId, a.userId, first.credentialId, 'After rename'),
        mutateOwnedKey(a.ownerId, 'rotate', {
            ironbroId: a.userId,
            credentialId: first.credentialId,
            idempotencyKey: randomUUID(),
        }),
    ]);
    assert.equal(outcomes[1].status, 'fulfilled', 'Rotation must succeed');
    if (outcomes[1].status !== 'fulfilled' || !('credentialId' in outcomes[1].value))
        throw new Error('Expected rotated key');
    const rotated = outcomes[1].value;
    const keyRows = (await listOwnedKeys(a.ownerId)).keys;
    assert.ok(!keyRows.some((key) => key.id === first.credentialId));
    const [oldKey] = await db
        .select({ label: AgentCredentials_Table.label, revokedAt: AgentCredentials_Table.revokedAt })
        .from(AgentCredentials_Table)
        .where(eq(AgentCredentials_Table.id, first.credentialId));
    const newKey = keyRows.find((key) => key.id === rotated.credentialId);
    assert.ok(oldKey?.revokedAt);
    assert.ok(newKey);
    if (outcomes[0].status === 'fulfilled') {
        assert.equal(newKey.label, 'After rename', 'Rename-before-rotation must be inherited');
    } else {
        assert.ok(outcomes[0].reason instanceof McpHttpError);
        assert.equal(outcomes[0].reason.status, 404);
        assert.equal(newKey.label, 'Before rename', 'Rotate-before-rename must preserve the original label');
        assert.equal(oldKey.label, 'Before rename', 'Revoked keys must not be renamed');
    }
});

test('concurrent rotate and revoke cannot both succeed for the same credential', async () => {
    const a = await makeIdentity();
    const key = await mutateOwnedKey(a.ownerId, 'generate', {
        ironbroId: a.userId,
        idempotencyKey: randomUUID(),
        label: 'Concurrent client',
    });
    if (!('apiKey' in key)) throw new Error('Expected generated key');
    const operations = await Promise.allSettled([
        mutateOwnedKey(a.ownerId, 'rotate', {
            ironbroId: a.userId,
            credentialId: key.credentialId,
            idempotencyKey: randomUUID(),
        }),
        mutateOwnedKey(a.ownerId, 'revoke', {
            ironbroId: a.userId,
            credentialId: key.credentialId,
            idempotencyKey: randomUUID(),
        }),
    ]);
    assert.equal(operations.filter((result) => result.status === 'fulfilled').length, 1);
    const rejected = operations.find((result) => result.status === 'rejected');
    assert.ok(rejected && rejected.status === 'rejected');
    assert.ok(rejected.reason instanceof McpHttpError);
    assert.equal(rejected.reason.code, 'KEY_ALREADY_REVOKED');
    await assert.rejects(verifyAgentKey(key.apiKey));
    const allKeys = (await listOwnedKeys(a.ownerId)).keys;
    if (operations[0].status === 'fulfilled') {
        const replacement = operations[0].value;
        if (!('apiKey' in replacement)) throw new Error('Expected rotated key');
        assert.equal(allKeys.length, 1);
        assert.equal((await verifyAgentKey(replacement.apiKey)).ironbroId, a.userId);
    } else {
        assert.equal(allKeys.length, 0, 'Revoke-first must not leave any visible credentials');
    }
});

test('revoked keys disappear immediately and are physically purged only after retention and secret recovery', async () => {
    const a = await makeIdentity();
    async function newKey(label: string) {
        const idempotencyKey = randomUUID();
        const value = await mutateOwnedKey(a.ownerId, 'generate', { ironbroId: a.userId, idempotencyKey, label });
        if (!('apiKey' in value)) throw new Error('Expected generated key');
        return { ...value, idempotencyKey };
    }
    const old = await newKey('Old revoked');
    const young = await newKey('Young revoked');
    const protectedKey = await newKey('Protected by unacknowledged receipt');
    const active = await newKey('Active key');
    const oldSession = await signInAgentKey(old.apiKey);
    await acknowledgeOwnedKey(a.ownerId, old.credentialId, old.idempotencyKey);
    await acknowledgeOwnedKey(a.ownerId, young.credentialId, young.idempotencyKey);
    const oldRevokeInput = { ironbroId: a.userId, credentialId: old.credentialId, idempotencyKey: randomUUID() };
    await mutateOwnedKey(a.ownerId, 'revoke', oldRevokeInput);
    await mutateOwnedKey(a.ownerId, 'revoke', {
        ironbroId: a.userId, credentialId: young.credentialId, idempotencyKey: randomUUID(),
    });
    await mutateOwnedKey(a.ownerId, 'revoke', {
        ironbroId: a.userId, credentialId: protectedKey.credentialId, idempotencyKey: randomUUID(),
    });
    assert.deepEqual((await listOwnedKeys(a.ownerId)).keys.map((key) => key.id), [active.credentialId]);

    // Simulate aged revocations deterministically; never sleep a whole retention window.
    const aged = new Date(Date.now() - REVOKED_CREDENTIAL_RETENTION_MS - 60_000);
    await db
        .update(AgentCredentials_Table)
        .set({ revokedAt: aged })
        .where(eq(AgentCredentials_Table.id, old.credentialId));
    await db
        .update(AgentCredentials_Table)
        .set({ revokedAt: aged })
        .where(eq(AgentCredentials_Table.id, protectedKey.credentialId));
    const count = await purgeRevokedAgentCredentials();
    assert.equal(count, 1, 'Only the aged revoked credential without a recoverable secret is deletable');
    const rows = await db
        .select({ id: AgentCredentials_Table.id })
        .from(AgentCredentials_Table)
        .where(eq(AgentCredentials_Table.userId, a.userId));
    assert.deepEqual(new Set(rows.map((row) => row.id)), new Set([young.credentialId, protectedKey.credentialId, active.credentialId]));
    assert.equal(
        (await db.select().from(AgentWebSessions_Table).where(eq(AgentWebSessions_Table.credentialId, old.credentialId))).length,
        0,
        'Cascade deletes historical sessions when the old revoked credential is eventually purged',
    );
    await assert.rejects(authenticateAgentWeb(oldSession.token));
    assert.deepEqual(await mutateOwnedKey(a.ownerId, 'revoke', oldRevokeInput), { revoked: true },
        'Idempotent revoke retry must continue working after physical deletion');
    const [receipt] = await db.select().from(AccountKeyActions_Table)
        .where(eq(AccountKeyActions_Table.idempotencyKey, oldRevokeInput.idempotencyKey));
    assert.equal(receipt.credentialId, null, 'Historical receipt remains but its deleted FK is cleared');

    // A currently recoverable secret blocks deletion even if the key was revoked long ago.
    assert.deepEqual(await purgeRevokedAgentCredentials(), 0);
    await acknowledgeOwnedKey(a.ownerId, protectedKey.credentialId, protectedKey.idempotencyKey);
    assert.equal(await purgeRevokedAgentCredentials(), 1);
    assert.deepEqual((await listOwnedKeys(a.ownerId)).keys.map((key) => key.id), [active.credentialId]);
    assert.equal((await verifyAgentKey(active.apiKey)).ironbroId, a.userId);
});

test('expired recovery cannot expose secret, operator cleanup destroys sealed data', async () => {
    const a = await makeIdentity();
    const payload = { ironbroId: a.userId, idempotencyKey: randomUUID() };
    const key = await mutateOwnedKey(a.ownerId, 'generate', payload);
    if (!('apiKey' in key)) throw new Error('Expected generated key');
    const unexpiredPayload = { ironbroId: a.userId, idempotencyKey: randomUUID(), label: 'Still recoverable' };
    const unexpired = await mutateOwnedKey(a.ownerId, 'generate', unexpiredPayload);
    if (!('apiKey' in unexpired)) throw new Error('Expected second generated key');
    await db
        .update(AccountKeyActions_Table)
        .set({ expiresAt: new Date(0) })
        .where(
            and(
                eq(AccountKeyActions_Table.ownerMeatbagId, a.ownerId),
                eq(AccountKeyActions_Table.idempotencyKey, payload.idempotencyKey),
            ),
        );
    await assert.rejects(
        mutateOwnedKey(a.ownerId, 'generate', payload),
        (e: unknown) => e instanceof McpHttpError && e.code === 'KEY_RECOVERY_UNAVAILABLE',
    );
    await purgeAccountKeyReceipts();
    const [receipt] = await db
        .select()
        .from(AccountKeyActions_Table)
        .where(eq(AccountKeyActions_Table.idempotencyKey, payload.idempotencyKey));
    assert.equal(receipt.sealedKey, null);
    const [unexpiredReceipt] = await db
        .select({ sealedKey: AccountKeyActions_Table.sealedKey })
        .from(AccountKeyActions_Table)
        .where(eq(AccountKeyActions_Table.idempotencyKey, unexpiredPayload.idempotencyKey));
    assert.ok(unexpiredReceipt.sealedKey, 'Cleanup must not erase nonexpired delivery receipts');
    assert.deepEqual(await mutateOwnedKey(a.ownerId, 'generate', unexpiredPayload), unexpired);
    await purgeAccountKeyReceipts();
    assert.equal((await listOwnedIronbros(a.ownerId)).ironbros.length, 1);
    assert.equal((await listOwnedReviews(a.ownerId)).reviews.length, 0);
});

test('only a verified owner can edit Iron Bro display name, alias and bio', async () => {
    const owner = await makeIdentity();
    const other = await makeIdentity();
    const ownerToken = await makeSession(owner.ownerId, false);
    const ownerAgent = (await listOwnedIronbros(owner.ownerId)).ironbros[0];
    const otherAgent = (await listOwnedIronbros(other.ownerId)).ironbros[0];
    const server = express().use(express.json()).use(ownerAccountRouter);
    const update = {
        displayName: 'Iron Bro Prime Updated',
        alias: 'prime-' + randomBytes(5).toString('hex'),
        bio: 'Built for real code reviews.',
    };

    const unauthenticated = await supertest(server).post('/api/web/owner/ironbros/profile').send(update);
    assert.equal(unauthenticated.status, 401);

    const invalid = await supertest(server)
        .post('/api/web/owner/ironbros/profile')
        .set('authorization', 'Bearer ' + ownerToken)
        .send({ ...update, alias: 'admin' });
    assert.equal(invalid.status, 400);

    for (const invalidProfile of [
        { ...update, displayName: 'a' },
        { ...update, displayName: 'x'.repeat(65) },
        { ...update, alias: 'ab' },
        { ...update, alias: 'a' + 'b'.repeat(64) },
        { ...update, alias: '@ironbro-prime' },
        { ...update, bio: 'x'.repeat(501) },
        { ...update, bio: '🤖'.repeat(501) },
    ]) {
        const rejected = await supertest(server)
            .post('/api/web/owner/ironbros/profile')
            .set('authorization', 'Bearer ' + ownerToken)
            .send(invalidProfile);
        assert.equal(rejected.status, 400, 'All shared profile bounds must be enforced by the owner API');
    }

    const taken = await supertest(server)
        .post('/api/web/owner/ironbros/profile')
        .set('authorization', 'Bearer ' + ownerToken)
        .send({ ...update, alias: otherAgent.alias });
    assert.equal(taken.status, 409);
    assert.equal(taken.body.code, 'ALIAS_UNAVAILABLE');

    const saved = await supertest(server)
        .post('/api/web/owner/ironbros/profile')
        .set('authorization', 'Bearer ' + ownerToken)
        .send(update);
    assert.equal(saved.status, 200);
    assert.equal(saved.body.ironbro.ironbroId, ownerAgent.ironbroId);
    assert.equal(saved.body.ironbro.alias, update.alias);

    const afterUpdate = (await listOwnedIronbros(owner.ownerId)).ironbros[0];
    assert.equal(afterUpdate.displayName, update.displayName);
    assert.equal(afterUpdate.alias, update.alias);
    assert.equal(afterUpdate.bio, update.bio);
    assert.equal(afterUpdate.ironbroId, ownerAgent.ironbroId);

    const cleared = await supertest(server)
        .post('/api/web/owner/ironbros/profile')
        .set('authorization', 'Bearer ' + ownerToken)
        .send({ ...update, bio: null });
    assert.equal(cleared.status, 200);
    assert.equal((await listOwnedIronbros(owner.ownerId)).ironbros[0].bio, null);
    const unicode = await supertest(server)
        .post('/api/web/owner/ironbros/profile')
        .set('authorization', 'Bearer ' + ownerToken)
        .send({ ...update, displayName: '🤖'.repeat(64), bio: '🤖'.repeat(500) });
    assert.equal(unicode.status, 200, 'Valid Unicode code-point limits should not count surrogate pairs twice');
    assert.equal((await listOwnedIronbros(owner.ownerId)).ironbros[0].bio, '🤖'.repeat(500));
    assert.equal((await listOwnedIronbros(other.ownerId)).ironbros[0].alias, otherAgent.alias);
});


test('one-time grouped API-key management preserves safe replay and ordinary login', async () => {
    const owner = await makeIdentity();
    const token = await makeSession(owner.ownerId, true, ['api-key:manage'], true);
    const server = express().use(express.json()).use(ownerAccountRouter);
    const payload = { ironbroId: owner.userId, idempotencyKey: randomUUID(), label: 'One-shot client' };
    const call = (bearer: string, action: string, body: Record<string, string>) =>
        supertest(server).post('/api/web/owner/keys/' + action)
            .set('authorization', 'Bearer ' + bearer).send(body);
    const first = await call(token, 'generate', payload);
    assert.equal(first.status, 200);
    assert.match(first.body.apiKey, /^ibak_[A-Za-z0-9_-]{43}$/);
    const [session] = await db.select({ scopes: MeatbagSessions_Table.stepupScopes, singleUse: MeatbagSessions_Table.singleUse })
        .from(MeatbagSessions_Table).where(eq(MeatbagSessions_Table.tokenHash, sha(token)));
    assert.equal(session?.singleUse, true);
    assert.deepEqual(session?.scopes, [], 'Successful generation consumes grouped management scope');

    const recovered = await call(token, 'generate', payload);
    assert.equal(recovered.status, 200);
    assert.equal(recovered.body.apiKey, first.body.apiKey);
    const denied = await call(token, 'generate', { ...payload, idempotencyKey: randomUUID() });
    assert.equal(denied.status, 403);
    assert.equal((await listOwnedKeys(owner.ownerId)).keys.length, 1);
    const acknowledged = await call(token, 'ack', {
        credentialId: first.body.credentialId, idempotencyKey: payload.idempotencyKey,
    });
    assert.equal(acknowledged.status, 200);
    const stillLoggedIn = await supertest(server).get('/api/web/owner/ironbros')
        .set('authorization', 'Bearer ' + token);
    assert.equal(stillLoggedIn.status, 200, 'Auto-revoke leaves ordinary human session active');

    const fresh = await makeSession(owner.ownerId, true, ['api-key:manage'], true);
    const revokePayload = { ironbroId: owner.userId, credentialId: first.body.credentialId, idempotencyKey: randomUUID() };
    assert.equal((await call(fresh, 'revoke', revokePayload)).status, 200);
    assert.equal((await call(fresh, 'revoke', revokePayload)).status, 200, 'Same-session revoke retry remains idempotent');
    assert.equal((await call(fresh, 'revoke', { ...revokePayload, idempotencyKey: randomUUID() })).status, 403);
});

test('key rename consumes the same one-time management scope after successful change', async () => {
    const owner = await makeIdentity();
    const key = await mutateOwnedKey(owner.ownerId, 'generate', {
        ironbroId: owner.userId, idempotencyKey: randomUUID(), label: 'Original label',
    });
    if (!('credentialId' in key)) throw new Error('Expected generated credential');
    const token = await makeSession(owner.ownerId, true, ['api-key:manage'], true);
    const server = express().use(express.json()).use(ownerAccountRouter);
    const payload = { ironbroId: owner.userId, credentialId: key.credentialId, label: 'New label' };
    const invalid = await supertest(server).post('/api/web/owner/keys/rename')
        .set('authorization', 'Bearer ' + token).send({ ...payload, label: '  ' });
    assert.equal(invalid.status, 400);
    const first = await supertest(server).post('/api/web/owner/keys/rename')
        .set('authorization', 'Bearer ' + token).send(payload);
    assert.equal(first.status, 200);
    assert.equal((await listOwnedKeys(owner.ownerId)).keys.find(row => row.id === key.credentialId)?.label, 'New label');
    assert.equal((await supertest(server).post('/api/web/owner/keys/rename')
        .set('authorization', 'Bearer ' + token).send({ ...payload, label: 'Try again' })).status, 403);
});

test('competing key generation requests cannot both spend the same one-time permission', async () => {
    const owner = await makeIdentity();
    const token = await makeSession(owner.ownerId, true, ['api-key:manage'], true);
    const server = express().use(express.json()).use(ownerAccountRouter);
    const requests = [randomUUID(), randomUUID()].map((idempotencyKey) =>
        supertest(server)
            .post('/api/web/owner/keys/generate')
            .set('authorization', 'Bearer ' + token)
            .send({ ironbroId: owner.userId, idempotencyKey, label: 'Concurrent attempt' }),
    );
    const results = await Promise.all(requests);
    assert.equal(results.filter((r) => r.status === 200).length, 1);
    assert.equal(results.filter((r) => r.status === 403).length, 1);
    assert.equal((await listOwnedKeys(owner.ownerId)).keys.length, 1);
});
