import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ReviewChecks_Table } from '../tables/reviewCheck.table.js';
import { SignalDeliveries_Table } from '../tables/signalDelivery.table.js';
import { SignalStatistics_Table } from '../tables/signalStatistics.table.js';
import { SignalCategory_Enum, Signals_Table } from '../tables/signal.table.js';
import { SignalProposals_Table } from '../tables/signalProposal.table.js';
import { Subscriptions_Table } from '../tables/subscription.table.js';
import { ReviewProjectContextPatch_Schema, ReviewReportItem_Schema } from '../schemas/reviewReport.schema.js';
import {
    normalizeAgentSuggestedVerdict,
    reportPlaceholderValues,
    reportedCheckStatuses,
    reviewCheckConstraints,
} from './reviewCheck.constraints.js';
import { reviewSessionConstraints } from './reviewSession.constraints.js';
import {
    signalConstraints,
    technologyFacetKeys,
    supportingPublicationConstraints,
    signalReporterConstraints,
} from './signal.constraints.js';
import type { Framework, KnownTechnologyFacetValue, Language, TechnologyFacetArray } from './signal.constraints.js';
import { signalProposalConstraints } from './signalProposal.constraints.js';
import { subscriptionConstraints } from './subscription.constraints.js';

describe('reusable entity constraints', () => {
    test('catalog enums drive PostgreSQL columns without duplicate hardcoded lists', () => {
        assert.deepEqual(SignalCategory_Enum.enumValues, signalConstraints.category.enum);
        assert.deepEqual(Signals_Table.source.enumValues, signalConstraints.source.enum);
        assert.deepEqual(SignalProposals_Table.source.enumValues, signalConstraints.source.enum);
        assert.deepEqual(SignalProposals_Table.status.enumValues, signalProposalConstraints.status.enum);
        assert.deepEqual(Subscriptions_Table.status.enumValues, subscriptionConstraints.status.enum);
    });

    test('statistics parameter contract includes independent issuance events', () => {
        assert.deepEqual(SignalStatistics_Table.parameter.enumValues, [
            'checkStatus',
            'finding',
            'userVerdict',
            'fixStatus',
            'userNote',
            'signalFeedback',
            'delivery',
        ]);
    });

    test('reporting enums drive PostgreSQL columns and MCP Zod contract', () => {
        assert.deepEqual(ReviewChecks_Table.checkStatus.enumValues, reviewCheckConstraints.checkStatus.enum);
        assert.deepEqual(ReviewChecks_Table.finding.enumValues, reviewCheckConstraints.finding.enum);
        assert.deepEqual(ReviewChecks_Table.userVerdict.enumValues, reviewCheckConstraints.userVerdict.enum);
        assert.deepEqual(ReviewChecks_Table.fixStatus.enumValues, reviewCheckConstraints.fixStatus.enum);
        assert.deepEqual(ReviewChecks_Table.signalFeedback.enumValues, reviewCheckConstraints.signalFeedback.enum);
        assert.deepEqual(
            SignalDeliveries_Table.modelIdentitySource.enumValues,
            reviewSessionConstraints.modelIdentitySource.enum,
        );

        for (const status of reportedCheckStatuses) {
            assert.equal(
                ReviewReportItem_Schema.safeParse({
                    signalId: '00000000-0000-4000-8000-000000000001',
                    checkStatus: status,
                    finding: status === 'checked' ? 'not-found' : status,
                    userVerdict: status === 'checked' ? 'withheld' : status,
                    agentSuggestedVerdict: status === 'checked' ? 'withheld' : status,
                    fixStatus: status === 'checked' ? 'withheld' : status,
                    signalFeedback: status === 'withheld' ? 'withheld' : 'not-evaluated',
                }).success,
                true,
            );
        }

        assert.deepEqual(reportPlaceholderValues, ['skipped', 'withheld']);
    });

    test('user withholding always masks the proposed agent verdict without inventing historical opinions', () => {
        for (const proposal of [...reviewCheckConstraints.agentSuggestedVerdict.enum, null]) {
            assert.equal(
                normalizeAgentSuggestedVerdict({ userVerdict: 'withheld', agentSuggestedVerdict: proposal }),
                'withheld',
            );
        }
        assert.equal(normalizeAgentSuggestedVerdict({ userVerdict: 'confirmed' }), null);
        assert.equal(
            reviewCheckConstraints.agentSuggestedVerdict.enum.includes('undetermined' as never),
            false,
        );
        assert.equal(
            normalizeAgentSuggestedVerdict({ userVerdict: 'confirmed', agentSuggestedVerdict: 'deferred-to-human' }),
            'deferred-to-human',
        );
        assert.equal(
            normalizeAgentSuggestedVerdict({ userVerdict: 'withheld', agentSuggestedVerdict: 'deferred-to-human' }),
            'withheld',
        );
        assert.equal(
            normalizeAgentSuggestedVerdict({ userVerdict: 'confirmed', agentSuggestedVerdict: 'false-positive' }),
            'false-positive',
        );
        assert.equal(
            normalizeAgentSuggestedVerdict({ userVerdict: 'confirmed', agentSuggestedVerdict: 'withheld' }),
            'withheld',
        );
    });

    test('published signals and proposals share optional attribution field contracts', () => {
        assert.equal(signalConstraints.reporter.type, 'object');
        assert.equal(signalConstraints.supportingPublications.items.type, 'object');
        assert.equal(signalProposalConstraints.reporter, signalConstraints.reporter);
        assert.equal(signalProposalConstraints.supportingPublications, signalConstraints.supportingPublications);
        assert.equal(signalProposalConstraints.architectureStyles, signalConstraints.architectureStyles);
        assert.equal(supportingPublicationConstraints.link.format, 'url');
        assert.equal(signalReporterConstraints.linkedinId.minLength, 3);
        assert.equal(signalReporterConstraints.linkedinId.maxLength, 100);
        assert.equal(signalReporterConstraints.linkedinId.regex.test('john-smith-123'), true);
    });

    test('architecture styles are separate from the six required reporting facets', () => {
        assert.equal(technologyFacetKeys.includes('architectureStyles' as never), false);
        assert.equal(Signals_Table.architectureStyles.name, 'architecture_styles');
        assert.equal(SignalProposals_Table.architectureStyles.name, 'architecture_styles');
        const values = signalConstraints.architectureStyles.items.suggestedValues;
        assert.equal(new Set(values).size, values.length);
        assert.ok(values.includes('microservices'));
        assert.ok(values.includes('microfrontends'));
        assert.ok(values.includes('modular-monolith'));
    });

    test('all six catalog technology facets are available to report validation', () => {
        assert.deepEqual(Object.keys(ReviewProjectContextPatch_Schema.shape), [...technologyFacetKeys]);
    });

    test('technology facets suggest known values but allow arbitrary strings', () => {
        const known: KnownTechnologyFacetValue<'languages'> = 'rust';
        const custom: Language = 'yet-unknown-language';
        const newFramework: Framework = 'yet-unknown-framework';
        const values: TechnologyFacetArray<'languages'> = [known, custom];

        assert.deepEqual(values, ['rust', 'yet-unknown-language']);
        assert.equal(newFramework, 'yet-unknown-framework');
        assert.equal(signalConstraints.languages.items.suggestedValues.includes(known), true);

        for (const key of technologyFacetKeys) {
            const suggestions: readonly string[] = signalConstraints[key].items.suggestedValues;
            assert.ok(suggestions.length > 0, `Missing suggestions for ${key}`);
            assert.equal(new Set(suggestions).size, suggestions.length, `Duplicate suggestions for ${key}`);
            assert.equal(ReviewProjectContextPatch_Schema.safeParse({ [key]: ['brand-new-technology'] }).success, true);
        }
        assert.equal(ReviewProjectContextPatch_Schema.safeParse({ languages: 'withheld' }).success, true);
        assert.equal(ReviewProjectContextPatch_Schema.safeParse({ languages: [12] }).success, false);
    });
});
