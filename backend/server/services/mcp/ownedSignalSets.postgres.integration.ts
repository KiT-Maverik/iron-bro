import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import {
    ContributionRestrictions_Table,
    ReviewProfiles_Table,
    ReviewProfileSets_Table,
    SignalSets_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import {
    getPrivateSets,
    listOwnedSignalSets,
    saveOwnedSignalSet,
    deleteOwnedSignalSet,
    savePrivateSet,
    listOwnedSignalSetSignals,
} from './privateSet.service.js';
import { getSignalSet } from '../sets/getSet.service.js';
import { listSignalSets } from '../sets/set.service.js';
import { listPublishedSignals } from '../signals/signal.service.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Owned Signal Set integration requires disposable DATABASE_URL');

const owner = randomUUID();
const otherOwner = randomUUID();
const created: string[] = [];
const createdSignals: string[] = [];

before(async () => {
    await db.insert(Users_Table).values([{ id: owner }, { id: otherOwner }]);
});
after(async () => {
    try {
        await db.delete(SignalSets_Table).where(inArray(SignalSets_Table.id, created));
        if (createdSignals.length) await db.delete(Signals_Table).where(inArray(Signals_Table.id, createdSignals));
        await db.delete(Users_Table).where(inArray(Users_Table.id, [owner, otherOwner]));
    } finally {
        await closeDatabaseConnection();
    }
});

test('one shared model preserves private ownership and publishes only public Community sets', async () => {
    const privateResult = await saveOwnedSignalSet(
        {
            name: 'Owner private ' + owner.slice(0, 8),
            description: null,
            visibility: 'private',
            signalIds: [],
        },
        owner,
    );
    const privateSet = privateResult.set;
    created.push(privateSet.id);
    assert.equal(privateSet.type, 'community');
    assert.equal(privateSet.visibility, 'private');
    assert.equal(privateSet.slug, null);
    assert.equal(await getSignalSet(privateSet.id), null, 'public detail must not serve private sets');
    assert.equal(
        (await getPrivateSets({}, owner)).sets.some((s) => s.id === privateSet.id),
        true,
    );
    assert.equal((await getPrivateSets({}, otherOwner)).sets.length, 0);
    assert.equal((await listOwnedSignalSets({}, otherOwner)).totalCount, 0);
    await assert.rejects(
        saveOwnedSignalSet(
            {
                setId: privateSet.id,
                expectedRevision: privateSet.revision,
                name: 'Takeover',
                description: null,
                signalIds: [],
                visibility: 'public',
            },
            otherOwner,
        ),
        (error: unknown) => error instanceof McpHttpError && error.status === 404,
    );
    const publicBefore = await listSignalSets({ page: 1, limit: 8 });
    assert.ok(!publicBefore.sets.some((s) => s.id === privateSet.id));

    const publicResult = await saveOwnedSignalSet(
        {
            setId: privateSet.id,
            expectedRevision: privateSet.revision,
            name: privateSet.name,
            description: null,
            visibility: 'public',
            signalIds: [],
        },
        owner,
    );
    assert.equal(publicResult.set.id, privateSet.id, 'visibility changes must preserve identity');
    assert.equal(publicResult.set.type, 'community');
    assert.equal(publicResult.set.visibility, 'public');
    assert.ok(publicResult.set.slug);
    assert.equal(
        (await getPrivateSets({}, owner)).sets.some((s) => s.id === privateSet.id),
        false,
    );
    assert.equal((await getSignalSet(privateSet.id))?.type, 'community');

    const ownerList = await listOwnedSignalSets({ page: 1, limit: 8 }, owner);
    assert.equal(ownerList.totalCount, 1);
    assert.equal(ownerList.sets[0]?.id, privateSet.id);
    const detail = await listOwnedSignalSets({ setId: privateSet.id }, owner);
    assert.deepEqual(detail.sets[0]?.signalIds, []);

    const legacy = await savePrivateSet(
        {
            name: 'Legacy private ' + owner.slice(0, 8),
            description: null,
            signalIds: [],
        },
        owner,
    );
    created.push(legacy.set.id);
    assert.equal((await getPrivateSets({}, owner)).sets.length, 1);
    await assert.rejects(
        savePrivateSet(
            {
                setId: privateSet.id,
                expectedRevision: publicResult.set.revision,
                name: 'Should not demote public',
                description: null,
                signalIds: [],
            },
            owner,
        ),
        (error: unknown) => error instanceof McpHttpError && error.status === 404,
    );

    const paged = await listOwnedSignalSets({ page: 1, limit: 4 }, owner);
    assert.equal(paged.totalCount, 2);
    assert.equal(paged.sets.length, 2);

    assert.deepEqual(await deleteOwnedSignalSet(legacy.set.id, owner), { deleted: true });
    assert.deepEqual(await deleteOwnedSignalSet(privateSet.id, owner), { deleted: true });
    assert.equal((await listOwnedSignalSets({}, owner)).totalCount, 0);
});

test('public owned set directory does not expose a private set by its UUID', async () => {
    const saved = await saveOwnedSignalSet(
        {
            name: 'Hidden selection ' + randomUUID().slice(0, 8),
            description: null,
            visibility: 'private',
            signalIds: [],
        },
        owner,
    );
    created.push(saved.set.id);
    const publicDirectory = await listSignalSets({ page: 1, limit: 8 });
    assert.ok(!publicDirectory.sets.some((s) => s.id === saved.set.id));
    const [persisted] = await db
        .select({
            visibility: SignalSets_Table.visibility,
            type: SignalSets_Table.type,
            ownerUserId: SignalSets_Table.ownerUserId,
        })
        .from(SignalSets_Table)
        .where(eq(SignalSets_Table.id, saved.set.id));
    assert.deepEqual(persisted, { visibility: 'private', type: 'community', ownerUserId: owner });
});

test('contribution restriction blocks private writes but not owner-authenticated Community publication', async () => {
    await db.insert(ContributionRestrictions_Table).values({
        userId: otherOwner,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    try {
        await assert.rejects(
            saveOwnedSignalSet(
                {
                    name: 'Restricted private ' + randomUUID().slice(0, 8),
                    description: null,
                    visibility: 'private',
                    signalIds: [],
                },
                otherOwner,
            ),
            (error: unknown) => error instanceof McpHttpError && error.status === 403,
        );
        const publicSet = await saveOwnedSignalSet(
            {
                name: 'Restricted public ' + randomUUID().slice(0, 8),
                description: null,
                visibility: 'public',
                signalIds: [],
            },
            otherOwner,
        );
        created.push(publicSet.set.id);
        assert.equal(publicSet.set.type, 'community');
        await assert.rejects(
            deleteOwnedSignalSet(publicSet.set.id, owner),
            (error: unknown) => error instanceof McpHttpError && error.status === 404,
        );
    } finally {
        await db.delete(ContributionRestrictions_Table).where(eq(ContributionRestrictions_Table.userId, otherOwner));
    }
});

test('real signal memberships remain private until published and are revoked on privatization', async () => {
    const slug = 'owned-membership-' + randomUUID().replaceAll('-', '');
    const [signal] = await db
        .insert(Signals_Table)
        .values({
            slug,
            name: 'Owned membership regression signal',
            summary: 'Membership visibility should follow Signal Set visibility in all public APIs',
            source: 'human',
            category: 'EFC',
            areas: ['backend'],
            problem: 'Private group membership might leak through public catalog filters',
            consequences: 'A third party could infer private selection intent',
            detection: 'Compare authenticated and public member filtering',
            recommendations: 'Require public visibility for visitor queries',
            exceptions: 'The verified owner may read their own private set',
        })
        .returning({ id: Signals_Table.id, publishedRevisionId: Signals_Table.publishedRevisionId });
    assert.ok(signal, 'signal fixture must exist');
    createdSignals.push(signal.id);
    // Publishing triggers install an immutable revision for every fresh signal.
    const createdSet = await saveOwnedSignalSet(
        {
            name: 'Member privacy ' + randomUUID().slice(0, 8),
            description: null,
            visibility: 'private',
            signalIds: [signal.id],
        },
        owner,
    );
    created.push(createdSet.set.id);
    assert.deepEqual(createdSet.set.signalIds, [signal.id]);
    assert.deepEqual((await getPrivateSets({ setId: createdSet.set.id }, owner)).sets[0]?.signalIds, [signal.id]);
    const privateMembers = await listOwnedSignalSetSignals({ setId: createdSet.set.id, page: 1, limit: 8 }, owner);
    assert.equal(privateMembers.totalCount, 1);
    assert.equal(privateMembers.signals[0]?.id, signal.id);
    await assert.rejects(
        listOwnedSignalSetSignals({ setId: createdSet.set.id, page: 1, limit: 8 }, otherOwner),
        (error: unknown) => error instanceof McpHttpError && error.status === 404,
    );
    assert.equal(await getSignalSet(createdSet.set.id), null);
    assert.equal((await listPublishedSignals({ setId: createdSet.set.id, page: 1, limit: 8 })).totalCount, 0);

    const published = await saveOwnedSignalSet(
        {
            setId: createdSet.set.id,
            expectedRevision: createdSet.set.revision,
            name: createdSet.set.name,
            description: null,
            visibility: 'public',
            signalIds: [signal.id],
        },
        owner,
    );
    assert.equal((await getSignalSet(published.set.id))?.signalCount, 1);
    assert.equal((await listPublishedSignals({ setId: published.set.id, page: 1, limit: 8 })).totalCount, 1);

    const privatized = await saveOwnedSignalSet(
        {
            setId: published.set.id,
            expectedRevision: published.set.revision,
            name: published.set.name,
            description: null,
            visibility: 'private',
            signalIds: [signal.id],
        },
        owner,
    );
    assert.equal(privatized.set.slug, null);
    assert.equal(await getSignalSet(privatized.set.id), null);
    assert.equal((await listPublishedSignals({ setId: privatized.set.id, page: 1, limit: 8 })).totalCount, 0);
    await assert.rejects(
        saveOwnedSignalSet(
            {
                setId: privatized.set.id,
                expectedRevision: published.set.revision,
                name: 'Stale overwrite',
                description: null,
                visibility: 'public',
                signalIds: [signal.id],
            },
            owner,
        ),
        (error: unknown) => error instanceof McpHttpError && error.status === 409,
    );
    const finalDetails = await listOwnedSignalSets({ setId: privatized.set.id }, owner);
    assert.deepEqual(finalDetails.sets[0]?.signalIds, [signal.id]);
    assert.equal(finalDetails.sets[0]?.signalCount, 1);
    await assert.rejects(
        saveOwnedSignalSet(
            {
                setId: privatized.set.id,
                expectedRevision: privatized.set.revision,
                name: privatized.set.name,
                description: null,
                visibility: 'private',
                signalIds: [signal.id, signal.id],
            },
            owner,
        ),
        (error: unknown) => error instanceof McpHttpError && error.status === 400,
    );
});

test("foreign Review Profiles cannot hold the creator's public Set hostage", async () => {
    const suffix = randomUUID().slice(0, 8);
    const original = await saveOwnedSignalSet(
        {
            name: 'Public link protection ' + suffix,
            description: null,
            visibility: 'public',
            signalIds: [],
        },
        owner,
    );
    created.push(original.set.id);
    const [externalProfile] = await db
        .insert(ReviewProfiles_Table)
        .values({
            userId: otherOwner,
            name: 'External set subscriber ' + suffix,
        })
        .returning({ id: ReviewProfiles_Table.id });
    assert.ok(externalProfile);
    await db.insert(ReviewProfileSets_Table).values({
        reviewProfileId: externalProfile.id,
        userId: otherOwner,
        setId: original.set.id,
    });
    const privatized = await saveOwnedSignalSet(
        {
            setId: original.set.id,
            expectedRevision: original.set.revision,
            name: original.set.name,
            description: null,
            visibility: 'private',
            signalIds: [],
        },
        owner,
    );
    assert.equal(privatized.set.visibility, 'private');
    assert.equal(await getSignalSet(privatized.set.id), null);
    assert.equal(
        (
            await db
                .select()
                .from(ReviewProfileSets_Table)
                .where(eq(ReviewProfileSets_Table.reviewProfileId, externalProfile.id))
        ).length,
        0,
        'privatization must revoke foreign profile links',
    );
    assert.equal(
        (await db.select().from(ReviewProfiles_Table).where(eq(ReviewProfiles_Table.id, externalProfile.id))).length,
        1,
        'revocation must preserve the external profile',
    );

    const [ownProfile] = await db
        .insert(ReviewProfiles_Table)
        .values({
            userId: owner,
            name: 'Own private profile ' + suffix,
        })
        .returning({ id: ReviewProfiles_Table.id });
    assert.ok(ownProfile);
    await db.insert(ReviewProfileSets_Table).values({
        reviewProfileId: ownProfile.id,
        userId: owner,
        setId: privatized.set.id,
    });
    assert.deepEqual(await deleteOwnedSignalSet(privatized.set.id, owner), { deleted: true });
    assert.equal(
        (
            await db
                .select()
                .from(ReviewProfileSets_Table)
                .where(eq(ReviewProfileSets_Table.reviewProfileId, ownProfile.id))
        ).length,
        0,
        'deletion cascades only the junction rows',
    );
    assert.equal(
        (await db.select().from(ReviewProfiles_Table).where(eq(ReviewProfiles_Table.id, ownProfile.id))).length,
        1,
        'owner profile survives its deleted Set',
    );
    await db.delete(ReviewProfiles_Table).where(inArray(ReviewProfiles_Table.id, [externalProfile.id, ownProfile.id]));

    const deletedPublic = await saveOwnedSignalSet(
        {
            name: 'Public deletion protection ' + suffix,
            description: null,
            visibility: 'public',
            signalIds: [],
        },
        owner,
    );
    created.push(deletedPublic.set.id);
    const [foreign] = await db
        .insert(ReviewProfiles_Table)
        .values({
            userId: otherOwner,
            name: 'Public deletion subscriber ' + suffix,
        })
        .returning({ id: ReviewProfiles_Table.id });
    assert.ok(foreign);
    await db.insert(ReviewProfileSets_Table).values({
        reviewProfileId: foreign.id,
        userId: otherOwner,
        setId: deletedPublic.set.id,
    });
    assert.deepEqual(await deleteOwnedSignalSet(deletedPublic.set.id, owner), { deleted: true });
    assert.equal(
        (await db.select().from(ReviewProfileSets_Table).where(eq(ReviewProfileSets_Table.reviewProfileId, foreign.id)))
            .length,
        0,
    );
    assert.equal(
        (await db.select().from(ReviewProfiles_Table).where(eq(ReviewProfiles_Table.id, foreign.id))).length,
        1,
    );
    await db.delete(ReviewProfiles_Table).where(eq(ReviewProfiles_Table.id, foreign.id));
});
