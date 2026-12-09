import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import {
    Sources_Table,
    SignalProposalSources_Table,
    SignalProposals_Table,
    SignalPublicationProposals_Table,
    SignalSources_Table,
    Signals_Table,
    Users_Table,
    Ironbros_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { proposeSignalPublication, reviewSignalPublicationProposal } from './signalPublicationProposal.service.js';

if (!process.env.DATABASE_URL) throw new Error('Citation integration tests require DATABASE_URL');
let userId: string;
let signalId: string;
let proposalId: string;

const source = {
    type: 'article' as const,
    title: 'Engineering Reliability Study',
    url: 'https://example.org/engineering/reliability',
};

function input(target: { signalId: string } | { signalProposalId: string }) {
    return {
        ...target,
        publication: source,
        relevance: 'Section 3 documents the engineering issue and its practical consequences.',
        locator: 'Section 3',
        attributeToMyAccount: false,
        idempotencyKey: randomUUID(),
    };
}
const errorCode = (code: string) => (error: unknown) => error instanceof McpHttpError && error.code === code;

before(async () => {
    const [user] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'citation-proposal-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    userId = user.id;
    await db.insert(Ironbros_Table).values({
        userId,
        username: 'citation-' + randomUUID().replaceAll('-', ''),
        displayName: 'Citation Agent',
    });
    const [signal] = await db
        .insert(Signals_Table)
        .values({
            slug: 'citation-test-' + randomUUID().replaceAll('-', ''),
            name: 'Missing failure recovery',
            summary: 'Failures are not recovered in this scenario.',
            source: 'human',
            category: 'RLB',
            areas: ['backend'],
            problem: 'A failure has no recovery path',
            consequences: 'Operations may fail',
            detection: 'Inspect retry and recovery handling',
            recommendations: 'Introduce bounded recovery',
            exceptions: 'Intentional fail fast',
            reporter: null,
        })
        .returning({ id: Signals_Table.id });
    signalId = signal.id;
    const [proposal] = await db
        .insert(SignalProposals_Table)
        .values({
            name: 'Unverified failure recovery proposal',
            summary: 'Recovery needs investigation.',
            source: 'human',
            category: 'RLB',
            areas: ['backend'],
            problem: 'Recovery may be absent',
            consequences: 'Service may fail',
            detection: 'Examine failure handling',
            recommendations: 'Implement recovery',
            exceptions: 'Expected fail-fast behavior',
            reporter: null,
        })
        .returning({ id: SignalProposals_Table.id });
    proposalId = proposal.id;
});

after(async () => {
    await closeDatabaseConnection();
});

test('published source proposal is private and moderated before linking', async () => {
    const payload = input({ signalId });
    const created = await proposeSignalPublication(payload, userId);
    assert.equal(created.status, 'pending');
    assert.equal(created.deduplicated, false);
    const [row] = await db
        .select()
        .from(SignalPublicationProposals_Table)
        .where(eq(SignalPublicationProposals_Table.id, created.publicationProposalId));
    assert.equal(row.userId, userId);
    assert.equal(row.creditedIronbroUserId, null);
    assert.equal(row.signalId, signalId);
    assert.equal(row.signalProposalId, null);
    assert.equal(row.locator, 'Section 3');
    assert.equal(row.status, 'pending');
    const beforeLinks = await db.select().from(SignalSources_Table).where(eq(SignalSources_Table.signalId, signalId));
    assert.equal(beforeLinks.length, 0);

    assert.deepEqual(await proposeSignalPublication(payload, userId), { ...created, deduplicated: true });
    assert.deepEqual(await proposeSignalPublication(input({ signalId }), userId), { ...created, deduplicated: true });
    await assert.rejects(
        proposeSignalPublication({ ...payload, locator: 'Section 5' }, userId),
        errorCode('IDEMPOTENCY_KEY_REUSED'),
    );

    await reviewSignalPublicationProposal(created.publicationProposalId, 'approved');
    const afterLinks = await db.select().from(SignalSources_Table).where(eq(SignalSources_Table.signalId, signalId));
    assert.equal(afterLinks.length, 1);
    const [publication] = await db.select().from(Sources_Table).where(eq(Sources_Table.id, afterLinks[0].sourceId));
    assert.equal(publication.title, source.title);
    await assert.rejects(proposeSignalPublication(payload, userId), errorCode('PUBLICATION_PROPOSAL_REVIEWED'));
    await assert.rejects(
        proposeSignalPublication(input({ signalId }), userId),
        errorCode('PUBLICATION_ALREADY_LINKED'),
    );
});

test('pending signal proposal accepts a later supporting publication', async () => {
    const second = input({ signalProposalId: proposalId });
    const created = await proposeSignalPublication(second, userId);
    const beforeLinks = await db
        .select()
        .from(SignalProposalSources_Table)
        .where(eq(SignalProposalSources_Table.proposalId, proposalId));
    assert.equal(beforeLinks.length, 0);
    const decision = await reviewSignalPublicationProposal(created.publicationProposalId, 'approved');
    assert.equal(decision.status, 'approved');
    const afterLinks = await db
        .select()
        .from(SignalProposalSources_Table)
        .where(eq(SignalProposalSources_Table.proposalId, proposalId));
    assert.equal(afterLinks.length, 1);
    assert.equal(afterLinks[0].sourceId != null, true);
});

test('citation submissions validate target identity and attribution consent', async () => {
    await assert.rejects(proposeSignalPublication(input({ signalId }), randomUUID()), errorCode('UNKNOWN_USER'));
    await assert.rejects(
        proposeSignalPublication({ ...input({ signalId }), signalProposalId: proposalId }, userId),
        errorCode('INVALID_TARGET'),
    );
    await assert.rejects(
        proposeSignalPublication({ ...input({ signalId }), signalId: undefined }, userId),
        errorCode('INVALID_TARGET'),
    );
    await assert.rejects(
        proposeSignalPublication({ ...input({ signalProposalId: randomUUID() }) }, userId),
        errorCode('SIGNAL_PROPOSAL_NOT_PENDING'),
    );
    const creditInput = {
        ...input({ signalId }),
        publication: { ...source, url: 'https://example.org/contributor-credit' },
        attributeToMyAccount: true,
    };
    const credited = await proposeSignalPublication(creditInput, userId);
    const [creditedRow] = await db
        .select({
            id: SignalPublicationProposals_Table.id,
            agent: SignalPublicationProposals_Table.creditedIronbroUserId,
        })
        .from(SignalPublicationProposals_Table)
        .where(eq(SignalPublicationProposals_Table.id, credited.publicationProposalId));
    assert.equal(creditedRow.agent, userId);
    const [unregistered] = await db
        .insert(Users_Table)
        .values({
            authIssuer: 'citation-no-agent-test',
            authSubject: randomUUID(),
        })
        .returning({ id: Users_Table.id });
    await assert.rejects(
        proposeSignalPublication({ ...creditInput, idempotencyKey: randomUUID() }, unregistered.id),
        errorCode('IRONBRO_IDENTITY_REQUIRED'),
    );
});

test('rejection never edits canonical publication relationships', async () => {
    const rejected = await proposeSignalPublication(
        {
            ...input({ signalId }),
            publication: { ...source, url: 'https://example.org/another-research', title: 'Another Research Article' },
        },
        userId,
    );
    await reviewSignalPublicationProposal(rejected.publicationProposalId, 'rejected');
    const [row] = await db
        .select()
        .from(SignalPublicationProposals_Table)
        .where(eq(SignalPublicationProposals_Table.id, rejected.publicationProposalId));
    assert.equal(row.status, 'rejected');
    const links = await db.select().from(SignalSources_Table).where(eq(SignalSources_Table.signalId, signalId));
    assert.equal(links.length, 1);
});
