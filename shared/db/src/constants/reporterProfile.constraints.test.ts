import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ReporterProfiles_Table } from '../tables/reporterProfile.table.js';
import { SignalDeliveries_Table } from '../tables/signalDelivery.table.js';
import { ReviewChecks_Table } from '../tables/reviewCheck.table.js';
import { reporterProfileConstraints } from './reporterProfile.constraints.js';
import { reviewSessionConstraints } from './reviewSession.constraints.js';
import { reviewCheckConstraints } from './reviewCheck.constraints.js';

test('reporter classifications share a single enum definition with review snapshots', () => {
    for (const key of [
        'professionalBackground',
        'engineeringExperience',
        'aiCodingExperience',
        'aiCodingAdoption',
    ] as const) {
        const values = reporterProfileConstraints[key].enum;
        assert.deepEqual(ReporterProfiles_Table[key].enumValues, values);
        assert.deepEqual(SignalDeliveries_Table[key].enumValues, values);
        assert.equal(ReporterProfiles_Table[key].notNull, false);
        assert.equal(SignalDeliveries_Table[key].notNull, false);
        assert.equal(ReporterProfiles_Table[key].hasDefault, false);
        assert.equal(SignalDeliveries_Table[key].hasDefault, false);
        assert.ok(values.includes('withheld'));
        assert.equal(new Set(values).size, values.length);
    }
    assert.equal(ReporterProfiles_Table.githubUsername.notNull, false);
    assert.equal(ReporterProfiles_Table.linkedinId.notNull, false);
    assert.equal(ReporterProfiles_Table.firstName.notNull, false);
    assert.equal(ReporterProfiles_Table.lastName.notNull, false);
    assert.equal(ReporterProfiles_Table.displayName.notNull, true);
    assert.equal(ReporterProfiles_Table.identityType.notNull, true);
    assert.deepEqual(ReporterProfiles_Table.identityType.enumValues, ['meatbag', 'iron-bro']);
    assert.equal(ReporterProfiles_Table.personalIdentityConsentAt.notNull, false);
    assert.equal(ReporterProfiles_Table.linkedinId.name, 'linkedin_id');
});

test('optional review metadata preserves explicit withholding without requiring new disclosures', () => {
    for (const key of ['repositoryType', 'repositoryMaturity', 'codeOrigin', 'repositoryRelationship'] as const) {
        assert.deepEqual(SignalDeliveries_Table[key].enumValues, reviewSessionConstraints[key].enum);
        assert.equal(SignalDeliveries_Table[key].notNull, false);
        assert.equal(SignalDeliveries_Table[key].hasDefault, false);
    }
    assert.deepEqual(ReviewChecks_Table.humanValidation.enumValues, reviewCheckConstraints.humanValidation.enum);
    assert.equal(ReviewChecks_Table.humanValidation.notNull, false);
    assert.equal(ReviewChecks_Table.humanValidation.hasDefault, false);
});
