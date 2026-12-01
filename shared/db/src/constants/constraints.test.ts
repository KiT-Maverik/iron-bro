import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ReviewChecks_Table } from '../tables/reviewCheck.table.js';
import { ReviewSessions_Table } from '../tables/reviewSession.table.js';
import { SignalCategory_Enum, Signals_Table } from '../tables/signal.table.js';
import { SignalProposals_Table } from '../tables/signalProposal.table.js';
import { Subscriptions_Table } from '../tables/subscription.table.js';
import { ReviewProjectContextPatch_Schema, ReviewReportItem_Schema } from '../schemas/reviewReport.schema.js';
import { reportPlaceholderValues, reportedCheckStatuses, reviewCheckConstraints } from './reviewCheck.constraints.js';
import { reviewSessionConstraints } from './reviewSession.constraints.js';
import { signalConstraints, technologyFacetKeys } from './signal.constraints.js';
import { signalProposalConstraints } from './signalProposal.constraints.js';
import { subscriptionConstraints } from './subscription.constraints.js';

describe('reusable entity constraints', () => {
    test('catalog enums drive PostgreSQL columns without duplicate hardcoded lists', () => {
        assert.deepEqual(SignalCategory_Enum.enumValues, signalConstraints.categories.items.enum);
        assert.deepEqual(Signals_Table.source.enumValues, signalConstraints.source.enum);
        assert.deepEqual(SignalProposals_Table.source.enumValues, signalConstraints.source.enum);
        assert.deepEqual(SignalProposals_Table.status.enumValues, signalProposalConstraints.status.enum);
        assert.deepEqual(Subscriptions_Table.status.enumValues, subscriptionConstraints.status.enum);
    });

    test('reporting enums drive PostgreSQL columns and MCP Zod contract', () => {
        assert.deepEqual(ReviewChecks_Table.checkStatus.enumValues, reviewCheckConstraints.checkStatus.enum);
        assert.deepEqual(ReviewChecks_Table.finding.enumValues, reviewCheckConstraints.finding.enum);
        assert.deepEqual(ReviewChecks_Table.userVerdict.enumValues, reviewCheckConstraints.userVerdict.enum);
        assert.deepEqual(ReviewChecks_Table.fixStatus.enumValues, reviewCheckConstraints.fixStatus.enum);
        assert.deepEqual(ReviewSessions_Table.modelIdentitySource.enumValues, reviewSessionConstraints.modelIdentitySource.enum);

        for (const status of reportedCheckStatuses) {
            assert.equal(ReviewReportItem_Schema.safeParse({
                signalId: 'CI-001',
                checkStatus: status,
                finding: status === 'checked' ? 'not-found' : status,
                userVerdict: status === 'checked' ? 'withheld' : status,
                fixStatus: status === 'checked' ? 'withheld' : status,
                userNote: status === 'checked' ? 'withheld' : status,
            }).success, true);
        }

        assert.deepEqual(reportPlaceholderValues, ['skipped', 'withheld']);
    });

    test('all six catalog technology facets are available to report validation', () => {
        assert.deepEqual(Object.keys(ReviewProjectContextPatch_Schema.shape), [...technologyFacetKeys]);
    });
});
