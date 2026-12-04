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
    ListSignals_Output_Schema,
    ListSignalSets_Output_Schema,
} from '@iron-bro/contracts/api';
import {
    Books_Table,
    ReporterProfiles_Table,
    SignalSetMembers_Table,
    SignalSets_Table,
    Signals_Table,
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

before(async () => {
    const unique = randomUUID().replaceAll('-', '');
    const [user] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'http-contract-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    if (!user) throw new Error('Could not create integration identity');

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
            category: 'SEC',
            areas: ['backend'],
            languages: ['typescript'],
            problem: 'Detect source response drift',
            consequences: 'Client data becomes inconsistent',
            detection: 'Compare public HTTP response against canonical contract',
            remediation: 'Use the canonical typed output',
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

    await db.insert(SignalSetMembers_Table).values({ setId, signalId });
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
    const index = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.signal.index}?category=SEC`,
    );
    assert.equal(index.status, 200);
    const page = ListSignals_Output_Schema.parse(index.body);
    assert.ok(page.signals.some((signal) => signal.id === signalId));

    const detail = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.signal.getById(signalId)}`,
    );
    assert.equal(detail.status, 200);
    assert.equal(GetSignal_Output_Schema.parse(detail.body).id, signalId);
    assert.equal(Object.hasOwn(detail.body, 'reporterUserId'), false);

    const statistics = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.signal.statistics(signalId)}`,
    );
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

    const detail = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.book.getBySlug(bookSlug)}`,
    );
    assert.equal(detail.status, 200);
    assert.equal(GetBook_Output_Schema.parse(detail.body).slug, bookSlug);
    assert.equal(Object.hasOwn(detail.body, 'createdAt'), false);
});

test('real HTTP reporter list/detail respect opt-in privacy and shared output schemas', async () => {
    const index = await supertest(app).get(`${apiModule.visitor}${visitorRoute.reporter.index}`);
    assert.equal(index.status, 200);
    const reporters = ListReporters_Output_Schema.parse(index.body);
    assert.ok(reporters.reporters.some((reporter) => reporter.id === publicReporterId));

    const detail = await supertest(app).get(
        `${apiModule.visitor}${visitorRoute.reporter.getById(publicReporterId)}`,
    );
    assert.equal(detail.status, 200);
    const reporter = GetReporter_Output_Schema.parse(detail.body);
    assert.equal(reporter.reporter.id, publicReporterId);
    assert.ok(reporter.signals.some((signal) => signal.id === signalId));
    assert.equal(Object.hasOwn(detail.body.reporter, 'userId'), false);
});
