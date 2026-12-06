import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import {
    ReporterProfiles_Table,
    Signals_Table,
    Users_Table,
    SignalDeliveries_Table,
    ReviewSessions_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { getPublishedSignal } from '../signals/signal.service.js';
import { deliverFreeSignals } from '../mcp/legacyIssuance.test.js';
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
const issuedReaderIds: string[] = [];

before(async () => {
    const [owner] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'reporter-privacy-postgres-test', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    if (!owner) throw new Error('Could not seed reporter integration owner');
    ownerId = owner.id;
});

after(async () => {
    // Review history and deliveries explicitly RESTRICT owner deletion to avoid accidental loss.
    // The disposable test owns these rows: remove checks via delivery CASCADE, then sessions,
    // then the test-only accounts, then the published signal.
    if (issuedReaderIds.length) {
        await db.delete(SignalDeliveries_Table).where(inArray(SignalDeliveries_Table.userId, issuedReaderIds));
        await db.delete(ReviewSessions_Table).where(inArray(ReviewSessions_Table.userId, issuedReaderIds));
        await db.delete(Users_Table).where(inArray(Users_Table.id, issuedReaderIds));
    }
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
        { firstName: 'Ada' },
        { linkedinId: 'ada-lovelace' },
        { showOnLeaderboard: true },
        { displayName: 'Ada', userId: ownerId },
    ]) {
        await assert.rejects(updateOwnReporterProfile(invalid, ownerId));
    }

    const [row] = await db
        .select({ publicId: ReporterProfiles_Table.publicId })
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, ownerId));
    assert.ok(row);
    publicId = row.publicId;

    // Historical published attribution may embed names, despite an account
    // now being pseudonymous; both public catalog and MCP projections redact.
    const [signal] = await db
        .insert(Signals_Table)
        .values({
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
            recommendations: 'Redact the linked JSON snapshot until acknowledgement.',
            exceptions: 'Unlinked editorial author metadata is independent.',
            reporter: { firstName: 'Ada', lastName: 'Lovelace', linkedinId: 'ada-lovelace' },
            reporterUserId: ownerId,
        })
        .returning({ id: Signals_Table.id });
    assert.ok(signal);
    signalId = signal.id;

    const hidden = await getPublishedSignal({ id: signalId });
    assert.equal(hidden?.reporter, null);
    assert.deepEqual(hidden?.reporterPersona, {
        displayName: persona.displayName,
        identityType: 'iron-bro',
        publicId,
        hasPublicProfile: false,
    });
    // Signal-level attribution is consented independently of Hall of Fame.
    const [reader] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'reporter-privacy-reader', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(reader);
    issuedReaderIds.push(reader.id);
    const issued = await deliverFreeSignals({ signalId, idempotencyKey: randomUUID(), size: 1 }, reader.id);
    assert.equal(issued.signals.length, 1);
    assert.deepEqual(issued.signals[0]?.reporterPersona, hidden?.reporterPersona);
    assert.equal(issued.signals[0]?.reporter, null);
    assert.equal(await getPublicReporter({ id: publicId }), null);

    const visiblePersona = await updateOwnReporterProfileWeb({ showOnLeaderboard: true }, ownerId);
    assert.equal(visiblePersona.hasPersonalIdentity, false);
    const pseudonymous = await getPublicReporter({ id: publicId });
    assert.equal(pseudonymous?.reporter.displayName, persona.displayName);
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporterPersona?.hasPublicProfile, true);
    assert.equal(pseudonymous?.reporter.firstName, null);
    assert.equal(pseudonymous?.reporter.linkedinId, null);
    assert.ok(!JSON.stringify(pseudonymous).includes(ownerId));

    await assert.rejects(
        updateOwnReporterProfileWeb(
            {
                firstName: 'Ada',
                lastName: 'Lovelace',
                linkedinId: 'ada-lovelace',
            },
            ownerId,
        ),
    );
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporter, null);

    const disclosed = await updateOwnReporterProfileWeb(
        {
            firstName: 'Ada',
            lastName: 'Lovelace',
            linkedinId: 'ada-lovelace',
            consentToPersonalAttribution: true,
        },
        ownerId,
    );
    assert.equal(disclosed.hasPersonalIdentity, true);
    assert.equal(disclosed.hasAcknowledgedIdentityRisk, true);
    assert.equal(await hasPersistedPersonalReporterIdentity(ownerId), true);
    assert.equal((await getPublicReporter({ id: publicId }))?.reporter.linkedinId, 'ada-lovelace');
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporter?.firstName, 'Ada');

    // Returning a profile to an agent must never expose the changed PII.
    assert.deepEqual(await getOwnReporterProfile(ownerId), { exists: true, profile: persona });
    // MCP-derived browser sessions are not an independent human proof: mask
    // PII in the default web projection until fresh owner reauthentication.
    const masked = await getOwnReporterProfileWeb(ownerId);
    assert.equal(masked.profile?.firstName, null);
    assert.equal(masked.profile?.hasPersonalIdentity, true);
    assert.equal(masked.profile?.sensitiveFieldsRedacted, true);

    // Website can update pseudonym independently of unchanged private fields.
    const relabeled = await updateOwnReporterProfileWeb({ displayName: 'Anonymous Builder' }, ownerId);
    assert.equal(relabeled.displayName, 'Anonymous Builder');
    assert.equal(relabeled.hasAcknowledgedIdentityRisk, true);

    const cleared = await updateOwnReporterProfileWeb(
        {
            firstName: null,
            lastName: null,
            linkedinId: null,
        },
        ownerId,
    );
    assert.equal(cleared.hasPersonalIdentity, false);
    assert.equal(cleared.hasAcknowledgedIdentityRisk, false);
    assert.equal(await hasPersistedPersonalReporterIdentity(ownerId), false);
    assert.equal((await getPublicReporter({ id: publicId }))?.reporter.firstName, null);
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporter, null);

    // Guard source of truth: legacy stored names activate the guard even
    // without the new website consent timestamp or a client-supplied flag.
    await db
        .update(ReporterProfiles_Table)
        .set({ firstName: 'Ada', personalIdentityConsentAt: null })
        .where(eq(ReporterProfiles_Table.userId, ownerId));
    assert.equal(await hasPersistedPersonalReporterIdentity(ownerId), true);
    assert.equal((await getPublicReporter({ id: publicId }))?.reporter.firstName, null);

    // P1: PostgreSQL ON DELETE SET NULL must scrub legacy PII JSON *before*
    // the account relationship disappears, not merely hide it in the SELECT.
    await db.delete(ReporterProfiles_Table).where(eq(ReporterProfiles_Table.userId, ownerId));
    const [unlinked] = await db
        .select({
            reporter: Signals_Table.reporter,
            reporterUserId: Signals_Table.reporterUserId,
        })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, signalId));
    assert.equal(unlinked?.reporterUserId, null);
    assert.equal(unlinked?.reporter, null);
    const afterProfileDeletion = await getPublishedSignal({ id: signalId });
    assert.equal(afterProfileDeletion?.reporter, null);
    assert.equal(afterProfileDeletion?.reporterPersona, null);

    // Fresh MCP issuance cannot retrieve the historic name or LinkedIn.
    const [secondReader] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'reporter-privacy-reader', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(secondReader);
    issuedReaderIds.push(secondReader.id);
    const afterDeletion = await deliverFreeSignals(
        {
            signalId,
            idempotencyKey: randomUUID(),
            size: 1,
        },
        secondReader.id,
    );
    assert.equal(afterDeletion.signals.length, 1);
    assert.equal(afterDeletion.signals[0]?.reporter, null);
    assert.equal(afterDeletion.signals[0]?.reporterPersona, null);
    assert.ok(!JSON.stringify(afterDeletion.signals).includes('ada-lovelace'));

    // The same DB trigger covers cascade profile removal on account deletion.
    await createOwnReporterProfile({}, ownerId);
    await db
        .update(Signals_Table)
        .set({
            reporterUserId: ownerId,
            reporter: { firstName: 'Ada', lastName: 'Lovelace', linkedinId: 'ada-lovelace' },
        })
        .where(eq(Signals_Table.id, signalId));
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporter, null);
    await db.delete(Users_Table).where(eq(Users_Table.id, ownerId));
    const [accountRemoved] = await db
        .select({
            reporter: Signals_Table.reporter,
            reporterUserId: Signals_Table.reporterUserId,
        })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, signalId));
    assert.equal(accountRemoved?.reporter, null);
    assert.equal(accountRemoved?.reporterUserId, null);
    assert.equal((await getPublishedSignal({ id: signalId }))?.reporter, null);
});
