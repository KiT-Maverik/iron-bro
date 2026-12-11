import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';
import {
    GetSignal_Output_Schema,
    GetSignalSet_Output_Schema,
    GetSignalStatistics_Output_Schema,
    PublicCatalogListSignals_Output_Schema,
    ListSignalSets_Output_Schema,
    WebMe_Output_Schema,
    WebReviewHistory_Output_Schema,
    WebReviewDetail_Output_Schema,
    WebReviewSharing_Output_Schema,
    PublicReviewSummary_Output_Schema,
    ReviewCiResults_Output_Schema,
} from '@iron-bro/contracts/api';
import { GetReviewProfiles_Output_Schema, GetPrivateSets_Output_Schema } from '@iron-bro/contracts/mcp';
import { createFrozenReviewSelection } from './frozenReviewSelection.service.js';
import { issueReviewCiToken } from './ciReviewToken.service.js';
import { revokeSession } from '../auth/meatbagAuth.service.js';
import { seedClaimedTestIronbro, seedHumanTestSession, seedAgentTestSession } from './claimedAgent.fixture.js';
import {
    SignalSetMembers_Table,
    SignalSets_Table,
    Signals_Table,
    Subscriptions_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { createApp } from '../../app.js';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';

if (!process.env.DATABASE_URL) throw new Error('HTTP contract integration requires DATABASE_URL');

const app = createApp();
let signalId: string;
let setId: string;
let ownerUserId: string;

before(async () => {
    const unique = randomUUID().replaceAll('-', '');
    const [user] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'http-contract-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    if (!user) throw new Error('Could not create integration identity');
    ownerUserId = user.id;
    await seedClaimedTestIronbro(ownerUserId);
    await db.insert(Subscriptions_Table).values({
        userId: ownerUserId,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });

    const [signal] = await db
        .insert(Signals_Table)
        .values({
            slug: `http-contract-signal-${unique}`,
            name: 'HTTP contract signal',
            summary: 'Public wire contract integration fixture',
            source: 'human',
            category: 'ALY',
            areas: ['backend'],
            languages: ['typescript'],
            problem: 'Detect source response drift',
            consequences: 'Client data becomes inconsistent',
            detection: 'Compare public HTTP response against canonical contract',
            recommendations: 'Use the canonical typed output',
            exceptions: 'Not applicable to untrusted input',
        })
        .returning({ id: Signals_Table.id });
    if (!signal) throw new Error('Could not create integration signal');
    signalId = signal.id;

    const [set] = await db
        .insert(SignalSets_Table)
        .values({ slug: `http-contract-set-${unique}`, name: 'HTTP contract fixture set' })
        .returning({ id: SignalSets_Table.id });
    if (!set) throw new Error('Could not create integration signal set');
    setId = set.id;

    // The public HTTP contract allows a minimum page size of four. Five
    // set-scoped fixtures guarantee a non-empty next page without relying
    // on other integration tests or a pre-populated catalog.
    const companions = await db
        .insert(Signals_Table)
        .values(
            Array.from({ length: 4 }, (_, index) => ({
                slug: `http-contract-cursor-${index}-${unique}`,
                name: `HTTP cursor companion ${index + 1}`,
                summary: 'ALY TypeScript signal for pagination testing',
                source: 'human' as const,
                category: 'ALY' as const,
                areas: ['backend'],
                languages: ['typescript'],
                problem: 'Cursor state can lose selected filters',
                consequences: 'Later pages may include unrelated signals',
                detection: 'Compare filtered pagination results',
                recommendations: 'Bind all facets to the cursor',
                exceptions: 'None',
            })),
        )
        .returning({ id: Signals_Table.id });
    assert.equal(companions.length, 4);
    await db
        .insert(SignalSetMembers_Table)
        .values([{ setId, signalId }, ...companions.map((companion) => ({ setId, signalId: companion.id }))]);
});

after(async () => {
    await closeDatabaseConnection();
});

test('real HTTP signal index/detail/statistics and set responses match canonical output schemas', async () => {
    const index = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.index}?category=ALY`);
    assert.equal(index.status, 200);
    const page = PublicCatalogListSignals_Output_Schema.parse(index.body);
    assert.ok(page.totalCount >= 1, 'visitor catalog must include a required totalCount');
    assert.ok(page.signals.some((signal) => signal.id === signalId));

    // The public catalog permits an unfiltered search with a supported page size.
    const unfiltered = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.index}?limit=4`);
    assert.equal(unfiltered.status, 200);
    assert.ok(PublicCatalogListSignals_Output_Schema.parse(unfiltered.body).totalCount >= page.totalCount);

    const facetQuery = `category=ALY&languages=typescript&setId=${setId}&limit=4`;
    const firstResponse = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.index}?${facetQuery}`);
    assert.equal(firstResponse.status, 200);
    const firstPage = PublicCatalogListSignals_Output_Schema.parse(firstResponse.body);
    assert.equal(firstPage.totalCount, 5, 'set-scoped fixtures isolate the filtered count');
    assert.equal(firstPage.signals.length, 4);
    assert.ok(firstPage.nextCursor);
    const cursor = encodeURIComponent(firstPage.nextCursor);
    const secondResponse = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.signal.index}?${facetQuery}&cursor=${cursor}`,
    );
    assert.equal(secondResponse.status, 200);
    const secondPage = PublicCatalogListSignals_Output_Schema.parse(secondResponse.body);
    assert.equal(secondPage.totalCount, firstPage.totalCount);
    assert.equal(secondPage.signals.length, 1);
    assert.equal(secondPage.nextCursor, null);
    assert.equal(
        new Set([...firstPage.signals, ...secondPage.signals].map((signal) => signal.id)).size,
        5,
        'cursor pages must cover every matching signal exactly once',
    );
    const numberedResponse = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.signal.index}?${facetQuery}&page=2`,
    );
    assert.equal(numberedResponse.status, 200);
    const numberedPage = PublicCatalogListSignals_Output_Schema.parse(numberedResponse.body);
    assert.equal(numberedPage.totalCount, 5);
    assert.deepEqual(
        numberedPage.signals.map((signal) => signal.id),
        secondPage.signals.map((signal) => signal.id),
    );
    const alteredFacet = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.signal.index}?category=ALY&languages=javascript&setId=${setId}&limit=4&cursor=${cursor}`,
    );
    assert.equal(alteredFacet.status, 400, 'cursor must bind to technology facet selection');

    const detail = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.getById(signalId)}`);
    assert.equal(detail.status, 200);
    assert.equal(GetSignal_Output_Schema.parse(detail.body).id, signalId);
    const byCode = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.getById(detail.body.code)}`);
    assert.equal(byCode.status, 200, 'display code must resolve to the category/index signal');
    assert.equal(GetSignal_Output_Schema.parse(byCode.body).id, signalId);
    const byUnpaddedCode = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.signal.getById(`ALY-${detail.body.index}`)}`,
    );
    assert.equal(byUnpaddedCode.status, 200, 'display padding must not affect the DB identity');
    assert.equal(GetSignal_Output_Schema.parse(byUnpaddedCode.body).id, signalId);
    const bySlug = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.getById(detail.body.slug)}`);
    assert.equal(bySlug.status, 200, 'preserve develop slug lookups');
    assert.equal(GetSignal_Output_Schema.parse(bySlug.body).id, signalId);
    assert.equal(Object.hasOwn(detail.body, 'reporterUserId'), false);

    const statistics = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.statistics(signalId)}`);
    assert.equal(statistics.status, 200);
    assert.equal(GetSignalStatistics_Output_Schema.parse(statistics.body).signalId, signalId);

    const setDirectory = `${apiModule.visitor}${visitorRoute.set.index}`;
    const sets = await supertest(app).get(`${setDirectory}?limit=24`);
    assert.equal(sets.status, 200);
    const firstSetPage = ListSignalSets_Output_Schema.parse(sets.body);
    let foundSet = firstSetPage.sets.some((set) => set.id === setId);
    for (let page = 2; !foundSet && page <= Math.ceil(firstSetPage.totalCount / 24); page++) {
        const next = await supertest(app).get(`${setDirectory}?limit=24&page=${page}`);
        assert.equal(next.status, 200);
        foundSet = ListSignalSets_Output_Schema.parse(next.body).sets.some((set) => set.id === setId);
    }
    assert.ok(foundSet, 'the fixture set must appear in the paginated public directory');

    const set = await supertest(app).get(`${apiModule.visitor}${visitorRoute.set.getById(setId)}`);
    assert.equal(set.status, 200);
    assert.equal(GetSignalSet_Output_Schema.parse(set.body).id, setId);
});

test('retired human reporter directory is not exposed by visitor API', async () => {
    const list = await supertest(app).get('/api/visitor/reporters');
    const detail = await supertest(app).get('/api/visitor/reporters/00000000-0000-4000-8000-000000000001');
    assert.equal(list.status, 404);
    assert.equal(detail.status, 404);
});

test('authenticated browser review/auth endpoints match shared contracts and preserve owner/privacy boundaries', async () => {
    const created = await createFrozenReviewSelection(
        { category: 'ALY', idempotencyKey: randomUUID() },
        ownerUserId,
        true,
    );
    const reviewId = created.reviewSessionId;
    const { token } = await seedHumanTestSession(ownerUserId);
    const bearer = `Bearer ${token}`;
    assert.equal(
        (await supertest(app).get('/api/web/me').set('authorization', 'Bearer ibak_fake')).status,
        401,
        'MCP API keys cannot become human owner web sessions',
    );

    const me = await supertest(app).get('/api/web/me').set('authorization', bearer);
    assert.equal(me.status, 200);
    assert.deepEqual(WebMe_Output_Schema.parse(me.body), { premium: true });

    const history = await supertest(app).get('/api/web/reviews?limit=50').set('authorization', bearer);
    assert.equal(history.status, 200);
    assert.ok(
        WebReviewHistory_Output_Schema.parse(history.body).reviews.some(
            (review) => review.reviewSessionId === reviewId,
        ),
    );

    const detail = await supertest(app).get(`/api/web/reviews/${reviewId}`).set('authorization', bearer);
    assert.equal(detail.status, 200);
    assert.equal(WebReviewDetail_Output_Schema.parse(detail.body).review.reviewSessionId, reviewId);
    assert.equal(Object.hasOwn(detail.body.review, 'userId'), false);
    assert.equal(Object.hasOwn(detail.body.review, 'shareTokenHash'), false);

    const amended = await supertest(app)
        .patch(`/api/web/reviews/${reviewId}`)
        .set('authorization', bearer)
        .send({ name: 'Contract review', description: 'HTTP contract regression' });
    assert.equal(amended.status, 200);
    assert.equal(WebReviewDetail_Output_Schema.parse(amended.body).review.name, 'Contract review');

    // Compare Reviews was removed from develop. The legacy path must not
    // return review data: the dynamic /:id route rejects 'compare' as a UUID.
    const removedComparison = await supertest(app)
        .get(`/api/web/reviews/compare?left=${reviewId}&right=${reviewId}`)
        .set('authorization', bearer);
    assert.equal(removedComparison.status, 400);

    const profiles = await supertest(app).get('/api/web/profiles').set('authorization', bearer);
    assert.equal(profiles.status, 200);
    GetReviewProfiles_Output_Schema.parse(profiles.body);
    const sets = await supertest(app).get('/api/web/private-sets').set('authorization', bearer);
    assert.equal(sets.status, 200);
    GetPrivateSets_Output_Schema.parse(sets.body);

    const sharing = await supertest(app)
        .post(`/api/web/reviews/${reviewId}/share`)
        .set('authorization', bearer)
        .send({ action: 'enable' });
    assert.equal(sharing.status, 200);
    const shared = WebReviewSharing_Output_Schema.parse(sharing.body);
    assert.ok(shared.sharePath?.startsWith('/reviews/share/'));
    const shareToken = shared.sharePath!.split('/').at(-1)!;

    const publicResponse = await supertest(app).get(`/api/reviews/share/${shareToken}`);
    assert.equal(publicResponse.status, 200);
    const publicReview = PublicReviewSummary_Output_Schema.parse(publicResponse.body);
    assert.equal(publicReview.status, 'open');
    for (const privateField of [
        'reviewSessionId',
        'userId',
        'visibility',
        'shareTokenHash',
        'profileSnapshot',
        'name',
    ]) {
        assert.equal(Object.hasOwn(publicResponse.body, privateField), false, privateField);
    }
    const ciToken = await issueReviewCiToken({ reviewSessionId: reviewId }, ownerUserId);
    const ciResponse = await supertest(app)
        .get(`/api/reviews/${reviewId}/results`)
        .set('authorization', `Bearer ${ciToken.token}`);
    assert.equal(ciResponse.status, 200);
    assert.equal(ReviewCiResults_Output_Schema.parse(ciResponse.body).review.reviewSessionId, reviewId);
    assert.equal(Object.hasOwn(ciResponse.body, 'token'), false);

    const unauthorized = await supertest(app).get(`/api/web/reviews/${reviewId}`);
    assert.equal(unauthorized.status, 401);

    const scopedAgent = await seedAgentTestSession(ownerUserId);
    const agentRead = await supertest(app)
        .get('/api/web/reviews?limit=5')
        .set('authorization', 'Bearer ' + scopedAgent.token);
    assert.equal(agentRead.status, 200, 'Agent web sessions may read their own review data');

    const exportDenied = await supertest(app)
        .get('/api/web/reviews/' + reviewId + '/export')
        .set('authorization', 'Bearer ' + scopedAgent.token);
    assert.equal(exportDenied.status, 403, 'Only the verified owner may export private review evidence');
    for (const path of ['/api/web/security/safeguards', '/api/web/privacy/anonymization']) {
        const forbidden = await supertest(app)
            .get(path)
            .set('authorization', 'Bearer ' + scopedAgent.token);
        assert.equal(forbidden.status, 403, 'Agent principal must never become a Meatbag owner at ' + path);
    }
    const untrustedApproval = await supertest(app)
        .post('/api/web/discussions/step-up-challenges')
        .set('authorization', 'Bearer ' + scopedAgent.token)
        .send({});
    assert.equal(untrustedApproval.status, 403, 'Agent cannot initiate human-only public discussion approval');
    const untrustedDisclosure = await supertest(app)
        .post('/api/web/discussions/create')
        .set('authorization', 'Bearer ' + scopedAgent.token)
        .send({ visibility: 'public' });
    assert.equal(untrustedDisclosure.status, 403, 'Agent cannot disclose publicly under human identity');
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/me')
                .set('authorization', 'Bearer ' + scopedAgent.apiKey)
        ).status,
        401,
        'Actual MCP API keys cannot be used as browser session tokens',
    );
    await revokeSession(scopedAgent.token);
    await revokeSession(token);
    assert.equal((await supertest(app).get('/api/web/me').set('authorization', bearer)).status, 401);
});
