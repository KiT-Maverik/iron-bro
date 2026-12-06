import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import supertest from 'supertest';
import { eq, and } from 'drizzle-orm';
import { Users_Table, Subscriptions_Table, ContributionRestrictions_Table } from '@iron-bro/db/restricted';

if (!process.env.DATABASE_URL) throw Error('PostgreSQL integration tests require DATABASE_URL');
process.env.IRON_BRO_INTERNAL_API_KEY = '0123456789abcdef0123456789abcdef';
process.env.IRON_BRO_MCP_OIDC_ISSUER = 'https://identity.integration.test';
const { db, closeDatabaseConnection } = await import('../../lib/postgres.js');
const { createApp } = await import('../../app.js');
const app = createApp();
const secret = process.env.IRON_BRO_INTERNAL_API_KEY!;
const issuer = process.env.IRON_BRO_MCP_OIDC_ISSUER!;
const path = '/api/mcp/auth/resolve';
const subject = randomUUID();

after(async () => {
    await db.delete(Users_Table).where(and(eq(Users_Table.authIssuer, issuer), eq(Users_Table.authSubject, subject)));
    await closeDatabaseConnection();
});

test('MCP account resolver is a private service route, not a user-controlled UUID endpoint', async () => {
    assert.equal((await supertest(app).post(path).send({ issuer, subject })).status, 401);
    assert.equal(
        (
            await supertest(app)
                .post(path)
                .set('x-ironbro-internal-key', 'wrong')
                .set('x-ironbro-user-id', randomUUID())
                .send({ issuer, subject })
        ).status,
        401,
    );
    assert.equal(
        (
            await supertest(app)
                .post(path)
                .set('x-ironbro-internal-key', secret)
                .send({ issuer: 'https://attacker.example.test', subject })
        ).status,
        403,
    );
    assert.equal(
        (
            await supertest(app)
                .post(path)
                .set('x-ironbro-internal-key', secret)
                .send({ issuer, subject, userId: randomUUID() })
        ).status,
        400,
    );
});

test('concurrent first logins resolve one owner; default is High Ground without paid state', async () => {
    const call = () => supertest(app).post(path).set('x-ironbro-internal-key', secret).send({ issuer, subject });
    const [first, second] = await Promise.all([call(), call()]);
    assert.equal(first.status, 200, JSON.stringify(first.body));
    assert.equal(second.status, 200, JSON.stringify(second.body));
    assert.equal(first.body.userId, second.body.userId);
    const owner = first.body.userId as string;
    const rows = await db
        .select()
        .from(Users_Table)
        .where(and(eq(Users_Table.authIssuer, issuer), eq(Users_Table.authSubject, subject)));
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.id, owner);
    assert.equal((await db.select().from(Subscriptions_Table).where(eq(Subscriptions_Table.userId, owner))).length, 0);
    assert.equal(
        (await db.select().from(ContributionRestrictions_Table).where(eq(ContributionRestrictions_Table.userId, owner)))
            .length,
        0,
    );
    const route = await supertest(app)
        .post('/api/mcp/sets')
        .set('x-ironbro-internal-key', secret)
        .set('x-ironbro-user-id', owner)
        .send({});
    assert.equal(route.status, 200, JSON.stringify(route.body));
    assert.ok(Array.isArray(route.body.sets));
});
