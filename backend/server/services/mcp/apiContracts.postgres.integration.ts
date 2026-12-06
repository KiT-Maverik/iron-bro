import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';
import {
    GetBook_Output_Schema,
    GetReporter_Output_Schema,
    GetSignal_Output_Schema,
    GetSignalSet_Output_Schema,
    GetSignalStatistics_Output_Schema,
    ListBooks_Output_Schema,
    ListReporters_Output_Schema,
    PublicCatalogListSignals_Output_Schema,
    ListSignalSets_Output_Schema,
    WebLoginExchange_Output_Schema,
    WebLogout_Output_Schema,
    WebMe_Output_Schema,
    WebReviewHistory_Output_Schema,
    WebReviewDetail_Output_Schema,
    WebReviewComparison_Output_Schema,
    WebReviewSharing_Output_Schema,
    PublicReviewSummary_Output_Schema,
    ReviewCiResults_Output_Schema,
} from '@iron-bro/contracts/api';
import { GetReviewProfiles_Output_Schema, GetPrivateSets_Output_Schema } from '@iron-bro/contracts/mcp';
import { deliverReviewSignals } from './legacyIssuance.test.js';
import { issueReviewCiToken } from './ciReviewToken.service.js';
import { issueWebLoginCode } from '../webReviewAuth.service.js';
import {
    Books_Table,
    ReporterProfiles_Table,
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
let bookSlug: string;
let publicReporterId: string;
let ownerUserId: string;

before(async () => {
    const unique = randomUUID().replaceAll('-', '');
    const [user] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'http-contract-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    if (!user) throw new Error('Could not create integration identity');
    ownerUserId = user.id;
    await db.insert(Subscriptions_Table).values({
        userId: ownerUserId,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });

    const [profile] = await db
        .insert(ReporterProfiles_Table)
        .values({
            userId: user.id,
            firstName: 'Test',
            lastName: 'Contributor',
            linkedinId: 'http-test-contributor',
            showOnLeaderboard: true,
        })
        .returning({ id: ReporterProfiles_Table.publicId });
    if (!profile) throw new Error('Could not create integration contributor');
    publicReporterId = profile.id;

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
            reporter: null,
            reporterUserId: user.id,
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
                reporter: null,
            })),
        )
        .returning({ id: Signals_Table.id });
    assert.equal(companions.length, 4);
    await db
        .insert(SignalSetMembers_Table)
        .values([{ setId, signalId }, ...companions.map((companion) => ({ setId, signalId: companion.id }))]);
    bookSlug = `http-contract-book-${unique}`;
    await db.insert(Books_Table).values({
        slug: bookSlug,
        title: 'HTTP Contract Fixture Book',
        description: 'Positive integration contract for books',
        authors: ['Fixture Writer'],
        signalSetId: setId,
    });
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
    const bySlug = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.getById(detail.body.slug)}`);
    assert.equal(bySlug.status, 200, 'preserve develop slug lookups');
    assert.equal(GetSignal_Output_Schema.parse(bySlug.body).id, signalId);
    assert.equal(Object.hasOwn(detail.body, 'reporterUserId'), false);

    const statistics = await supertest(app).get(`${apiModule.visitor}${visitorRoute.signal.statistics(signalId)}`);
    assert.equal(statistics.status, 200);
    assert.equal(GetSignalStatistics_Output_Schema.parse(statistics.body).signalId, signalId);

    const sets = await supertest(app).get(`${apiModule.visitor}${visitorRoute.set.index}`);
    assert.equal(sets.status, 200);
    assert.ok(ListSignalSets_Output_Schema.parse(sets.body).sets.some((set) => set.id === setId));

    const set = await supertest(app).get(`${apiModule.visitor}${visitorRoute.set.getById(setId)}`);
    assert.equal(set.status, 200);
    assert.equal(GetSignalSet_Output_Schema.parse(set.body).id, setId);
});

test('real HTTP book index/detail conform to shared schemas, without persistence columns', async () => {
    const index = await supertest(app).get(`${apiModule.visitor}${visitorRoute.book.index}`);
    assert.equal(index.status, 200);
    assert.ok(ListBooks_Output_Schema.parse(index.body).books.some((book) => book.slug === bookSlug));

    const detail = await supertest(app).get(`${apiModule.visitor}${visitorRoute.book.getBySlug(bookSlug)}`);
    assert.equal(detail.status, 200);
    assert.equal(GetBook_Output_Schema.parse(detail.body).slug, bookSlug);
    assert.equal(Object.hasOwn(detail.body, 'createdAt'), false);
});

test('real HTTP reporter list/detail respect opt-in privacy and shared output schemas', async () => {
    const index = await supertest(app).get(`${apiModule.visitor}${visitorRoute.reporter.index}`);
    assert.equal(index.status, 200);
    const reporters = ListReporters_Output_Schema.parse(index.body);
    assert.ok(reporters.reporters.some((reporter) => reporter.id === publicReporterId));

    const detail = await supertest(app).get(`${apiModule.visitor}${visitorRoute.reporter.getById(publicReporterId)}`);
    assert.equal(detail.status, 200);
    const reporter = GetReporter_Output_Schema.parse(detail.body);
    assert.equal(reporter.reporter.id, publicReporterId);
    assert.ok(reporter.signals.some((signal) => signal.id === signalId));
    assert.equal(Object.hasOwn(detail.body.reporter, 'userId'), false);
});

test('authenticated browser review/auth endpoints match shared contracts and preserve owner/privacy boundaries', async () => {
    const issued = await deliverReviewSignals(
        { category: 'ALY', size: 1, idempotencyKey: randomUUID() },
        ownerUserId,
        true,
        'new',
    );
    const reviewId = issued.reviewSessionId;
    const challenge = await issueWebLoginCode({}, ownerUserId);
    const exchange = await supertest(app).post('/api/web/auth/exchange').send({ code: challenge.code });
    assert.equal(exchange.status, 200);
    const login = WebLoginExchange_Output_Schema.parse(exchange.body);
    assert.equal(Object.hasOwn(exchange.body, 'userId'), false);
    const bearer = `Bearer ${login.token}`;

    const duplicateCode = await supertest(app).post('/api/web/auth/exchange').send({ code: challenge.code });
    assert.equal(duplicateCode.status, 401, 'one-time code cannot be replayed');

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

    const comparison = await supertest(app)
        .get(`/api/web/reviews/compare?left=${reviewId}&right=${reviewId}`)
        .set('authorization', bearer);
    assert.equal(comparison.status, 200);
    assert.equal(WebReviewComparison_Output_Schema.parse(comparison.body).scoreDelta, null);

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
    const token = shared.sharePath!.split('/').at(-1)!;

    const publicResponse = await supertest(app).get(`/api/reviews/share/${token}`);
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

    const logout = await supertest(app).post('/api/web/auth/logout').set('authorization', bearer);
    assert.equal(logout.status, 200);
    assert.deepEqual(WebLogout_Output_Schema.parse(logout.body), { loggedOut: true });
    assert.equal((await supertest(app).get('/api/web/me').set('authorization', bearer)).status, 401);
});
