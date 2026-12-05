import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { ReporterProfiles_Table, Signals_Table, Users_Table } from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { getPublishedSignal } from '../signals/signal.service.js';
import { getPublicReporter } from '../reporters/reporter.service.js';
import {
    createOwnReporterProfile,
    getOwnReporterProfile,
    getOwnReporterProfileWeb,
    hasPersistedPersonalReporterIdentity,
    updateOwnReporterProfile,
    updateOwnReporterProfileWeb,
} from './reporterProfile.service.js';

if (!process.env.DATABASE_URL) throw new Error('Reporter identity integration tests require a disposable DATABASE_URL');

let ownerId: string;
let signalId: string;
let publicId: string;

before(async () => {
    const [owner] = await db.insert(Users_Table)
        .values({ authIssuer: 'reporter-privacy-postgres-test', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    if (!owner) throw new Error('Could not seed reporter integration owner');
    ownerId = owner.id;
});

after(async () => {
    if (signalId) await db.delete(Signals_Table).where(eq(Signals_Table.id, signalId));
    if (ownerId) await db.delete(Users_Table).where(eq(Users_Table.id, ownerId));
    await closeDatabaseConnection();
});

test('pseudonymous defaults, real-database privacy boundary and human-only acknowledgement', async () => {
    const persona = await createOwnReporterProfile({}, ownerId);
    assert.equal(persona.identityType, 'iron-bro');
    assert.match(persona.displayName, /^Iron Bro-[a-p]{8}$/);
    assert.deepEqual(await getOwnReporterProfile(ownerId), { exists: true, profile: persona });
    assert.equal(await hasPersistedPersonalReporterIdentity(ownerId), false);

    for (const invalid of [
        { firstName: 'Ada' }, { linkedinId: 'ada-lovelace' },
        { showOnLeaderboard: true }, { displayName: 'Ada', userId: ownerId },
    ]) {
        await assert.rejects(updateOwnReporterProfile(invalid, ownerId));
    }

    const [row] = await db.select({ publicId: ReporterProfiles_Table.publicId })
        .from(ReporterProfiles_Table).where(eq(ReporterProfiles_Table.userId, ownerId));
    assert.ok(row);
    publicId = row.publicId;

    // Historical published attribution may embed names, despite an account
    // now being pseudonymous; both public catalog and MCP projections redact.
    const [signal] = await db.insert(Signals_Table).values({
        slug: 'reporter-identity-integration-' + randomUUID().replaceAll('-', ''),
        name: 'Reporter privacy integration sample',
        summary: 'Integration-only example for author privacy',
        source: 'human',
        category: 'SEC',
        areas: ['backend'],
        languages: ['typescript'],
        problem: 'A signal retains old public author metadata.',
        consequences: 'Identity could leak without public projection filtering.',
        detection: 'Inspect the catalog response when owner has not acknowledged.',
        remediation: 'Redact the linked JSON snapshot until acknowledgement.',
        exceptions: 'Unlinked editorial author metadata is independent.',
        reporter: { firstName: 'Ada', lastName: 'Lovelace', linkedinId: 'ada-lovelace' },
        reporterUserId: ownerId,
    }).returning({ id: Signals_Table.id });
    assert.ok(signal);
    signalId = signal.id;

    const hidden = await getPublishedSignal({ id: signalId });
    assert.equal(hidden?.reporter, null);
    assert.equal(await getPublicReporter({ id: publicId }), null);

    const visiblePersona = await updateOwnReporterProfileWeb({ showOnLeaderboard: true }, ownerId);
    assert.equal(visiblePersona.hasPersonalIdentity, false);
    const pseudonymous = await getPublicReporter({ id: publicId });
    assert.equal(pseudonymous?.reporter.displayName, persona.displayName);
    assert.equal(pseudonymous?.reporter.firstName, null);
    assert.equal(pseudonymous?.reporter.linkedinId, null);
    assert.ok(!JSON.stringify(pseudonymous).includes(ownerId));

    await assert.rejects(updateOwnReporterProfileWeb({
        firstName: 'Ada', lastName: 'Lovelace', linkedinId: 'ada-lovelace',
    }, ownerId));
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporter, null);

    const disclosed = await updateOwnReporterProfileWeb({
        firstName: 'Ada', lastName: 'Lovelace', linkedinId: 'ada-lovelace',
        consentToPersonalAttribution: true,
    }, ownerId);
    assert.equal(disclosed.hasPersonalIdentity, true);
    assert.equal(disclosed.hasAcknowledgedIdentityRisk, true);
    assert.equal(await hasPersistedPersonalReporterIdentity(ownerId), true);
    assert.equal((await getPublicReporter({ id: publicId }))?.reporter.linkedinId, 'ada-lovelace');
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporter?.firstName, 'Ada');

    // Returning a profile to an agent must never expose the changed PII.
    assert.deepEqual(await getOwnReporterProfile(ownerId), { exists: true, profile: persona });
    assert.equal((await getOwnReporterProfileWeb(ownerId)).profile?.firstName, 'Ada');

    // Website can update pseudonym independently of unchanged private fields.
    const relabeled = await updateOwnReporterProfileWeb({ displayName: 'Anonymous Builder' }, ownerId);
    assert.equal(relabeled.displayName, 'Anonymous Builder');
    assert.equal(relabeled.hasAcknowledgedIdentityRisk, true);

    const cleared = await updateOwnReporterProfileWeb({
        firstName: null, lastName: null, linkedinId: null,
    }, ownerId);
    assert.equal(cleared.hasPersonalIdentity, false);
    assert.equal(cleared.hasAcknowledgedIdentityRisk, false);
    assert.equal(await hasPersistedPersonalReporterIdentity(ownerId), false);
    assert.equal((await getPublicReporter({ id: publicId }))?.reporter.firstName, null);
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporter, null);

    // Guard source of truth: legacy stored names activate the guard even
    // without the new website consent timestamp or a client-supplied flag.
    await db.update(ReporterProfiles_Table).set({ firstName: 'Ada', personalIdentityConsentAt: null })
        .where(eq(ReporterProfiles_Table.userId, ownerId));
    assert.equal(await hasPersistedPersonalReporterIdentity(ownerId), true);
    assert.equal((await getPublicReporter({ id: publicId }))?.reporter.firstName, null);
});
