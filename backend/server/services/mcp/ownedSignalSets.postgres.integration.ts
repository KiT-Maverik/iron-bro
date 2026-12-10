import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import { ContributionRestrictions_Table, SignalSets_Table, Users_Table } from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import {
    getPrivateSets,
    listOwnedSignalSets,
    saveOwnedSignalSet,
    deleteOwnedSignalSet,
    savePrivateSet,
} from './privateSet.service.js';
import { getSignalSet } from '../sets/getSet.service.js';
import { listSignalSets } from '../sets/set.service.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Owned Signal Set integration requires disposable DATABASE_URL');

const owner = randomUUID();
const otherOwner = randomUUID();
const created: string[] = [];

before(async () => {
    await db.insert(Users_Table).values([{ id: owner }, { id: otherOwner }]);
});
after(async () => {
    try {
        await db.delete(SignalSets_Table).where(inArray(SignalSets_Table.id, created));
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
