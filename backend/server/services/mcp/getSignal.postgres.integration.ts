import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { count, eq } from 'drizzle-orm';
import supertest from 'supertest';
import { apiModule, mcpApiRoutes, visitorRoute } from '@iron-bro/api';
import { GetSignalApi_Response_Schema, GetSignal_Output_Schema } from '@iron-bro/contracts/api';
import {
    ReviewSessions_Table,
    SignalDeliveries_Table,
    SignalStatistics_Table,
    Signals_Table,
} from '@iron-bro/db/restricted';

// Set the service secret before importing the Express app/config in this isolated test worker.
const serviceKey = 'get-signal-integration-test-internal-key-1234567890';
process.env.IRON_BRO_INTERNAL_API_KEY = serviceKey;
const { createApp } = await import('../../app.js');
const { db, closeDatabaseConnection } = await import('../../lib/postgres.js');
const app = createApp();
const agentId = randomUUID();

after(async () => {
    await closeDatabaseConnection();
});

test('MCP get_signal resolves UUID, slug, padded and unpadded codes without issuing a review', async () => {
    const slug = 'mcp-signal-code-' + randomUUID().replaceAll('-', '');
    const [created] = await db
        .insert(Signals_Table)
        .values({
            slug,
            name: 'Read-only MCP signal code fixture',
            summary: 'Verify that catalog lookup never issues a check',
            source: 'human',
            category: 'TST',
            areas: ['backend'],
            problem: 'Accidentally treating detail lookup as a review delivery',
            consequences: 'Unrequested reporting obligations or statistics changes',
            detection: 'Compare review records and lifetime counters before and after reads',
            recommendations: 'Keep catalog reads separate from review issuance',
            exceptions: 'None',
        })
        .returning({ id: Signals_Table.id, index: Signals_Table.index, category: Signals_Table.category });
    assert.ok(created);

    const code = `${created.category}-${String(created.index).padStart(3, '0')}`;
    const snapshot = async () => {
        const [sessions] = await db.select({ n: count() }).from(ReviewSessions_Table);
        const [deliveries] = await db.select({ n: count() }).from(SignalDeliveries_Table);
        const stats = await db
            .select({
                parameter: SignalStatistics_Table.parameter,
                value: SignalStatistics_Table.value,
                count: SignalStatistics_Table.count,
            })
            .from(SignalStatistics_Table)
            .where(eq(SignalStatistics_Table.signalId, created.id));
        return { sessions: sessions?.n, deliveries: deliveries?.n, stats };
    };
    const before = await snapshot();

    const getMcp = (id: string) =>
        supertest(app)
            .post(mcpApiRoutes.getSignal)
            .set('x-ironbro-internal-key', serviceKey)
            .set('x-ironbro-user-id', agentId)
            .send({ id });

    for (const id of [created.id, slug, code, `${created.category}-${created.index}`]) {
        const response = await getMcp(id);
        assert.equal(response.status, 200, id);
        const { signal } = GetSignalApi_Response_Schema.parse(response.body);
        assert.equal(signal.id, created.id);
        assert.equal(signal.code, code);
        assert.equal(signal.slug, slug);
        assert.equal(Object.hasOwn(signal, 'reporterUserId'), false);
    }

    const visitor = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.getById(code)}`);
    assert.equal(visitor.status, 200);
    assert.equal(GetSignal_Output_Schema.parse(visitor.body).id, created.id);

    const missing = await getMcp(randomUUID());
    assert.equal(missing.status, 404);
    assert.equal(missing.body.code, 'SIGNAL_NOT_FOUND');
    const nonexistentCode = await getMcp('TST-2147483647');
    assert.equal(nonexistentCode.status, 404);
    assert.equal(nonexistentCode.body.code, 'SIGNAL_NOT_FOUND');

    for (const invalid of ['TST-000', 'ZZZ-001', 'TST-2147483648']) {
        const denied = await getMcp(invalid);
        assert.equal(denied.status, 400, invalid);
        assert.equal(denied.body.code, 'INVALID_ARGUMENTS');
    }

    const withoutServiceKey = await supertest(app).post(mcpApiRoutes.getSignal).send({ id: code });
    assert.equal(withoutServiceKey.status, 401);
    const withoutAgentId = await supertest(app)
        .post(mcpApiRoutes.getSignal)
        .set('x-ironbro-internal-key', serviceKey)
        .send({ id: code });
    assert.equal(withoutAgentId.status, 401);

    assert.deepEqual(await snapshot(), before, 'Catalog reads must not create sessions, deliveries or signal statistics');
});
