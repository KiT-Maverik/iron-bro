import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { describe, test } from 'node:test';

const execFileAsync = promisify(execFile);
const scriptDirectory = path.resolve(import.meta.dirname);
const packageRoot = path.resolve(scriptDirectory, '../..');
const scriptPath = path.join(scriptDirectory, 'generateSafeSchemas.utils.ts');
const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
import { signalConstraints } from '../../src/constants/signal.constraints.js';

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        test('generates schemas for all registered persisted entities', async () => {
            const { stdout } = await execFileAsync(npxCommand, ['tsx', scriptPath], {
                cwd: packageRoot,
            });

            assert.match(stdout, /Generated 46 standalone Zod schemas\./);
            assert.match(stdout, /Wrote 23 generated schema files to/);

            for (const [fileName, entityName] of [
                ['signal.schema.ts', 'Signal'],
                ['signalSet.schema.ts', 'SignalSet'],
                ['source.schema.ts', 'Source'],
                ['reviewSessionStatistic.schema.ts', 'ReviewSessionStatistic'],
                ['reporterProfile.schema.ts', 'ReporterProfile'],
                ['reviewSession.schema.ts', 'ReviewSession'],
                ['reviewSessionSignal.schema.ts', 'ReviewSessionSignal'],
                ['reviewAgentAssignment.schema.ts', 'ReviewAgentAssignment'],
                ['signalDelivery.schema.ts', 'SignalDelivery'],
                ['reviewProfile.schema.ts', 'ReviewProfile'],
                ['thresholdPolicy.schema.ts', 'ThresholdPolicy'],
                ['contributionRestriction.schema.ts', 'ContributionRestriction'],
                ['thresholdRule.schema.ts', 'ThresholdRule'],
                ['reviewCheck.schema.ts', 'ReviewCheck'],
                ['privateSignalSet.schema.ts', 'PrivateSignalSet'],
                ['privateSignalSetMember.schema.ts', 'PrivateSignalSetMember'],
                ['reviewCiToken.schema.ts', 'ReviewCiToken'],
                ['reviewWebLoginCode.schema.ts', 'ReviewWebLoginCode'],
                ['reviewWebSession.schema.ts', 'ReviewWebSession'],
                ['user.schema.ts', 'User'],
                ['signalProposal.schema.ts', 'SignalProposal'],
                ['subscription.schema.ts', 'Subscription'],
                ['platformFeedback.schema.ts', 'PlatformFeedback'],
            ] as const) {
                const content = await readFile(path.join(packageRoot, 'src/schemas/generated', fileName), 'utf8');

                assert.match(content, new RegExp(`export const ${entityName}_Insert_Schema =`));
                assert.match(content, new RegExp(`export const ${entityName}_Select_Schema =`));
                assert.doesNotMatch(content, /@satisfies</);
                assert.match(content, /\.strict\(\);/);

                if (entityName === 'Signal' || entityName === 'SignalProposal') {
                    for (const field of ['category', 'areas', 'architectureStyles', 'reporter']) {
                        assert.ok(content.includes(field), `Missing ${field} from generated ${entityName} schema`);
                    }
                }

                if (entityName === 'Signal' || entityName === 'SignalProposal') {
                    assert.ok(!content.includes('supportingPublications'), 'Publications must be relational');
                }

                if (entityName === 'Signal') {
                    for (const category of signalConstraints.category.enum) {
                        assert.ok(
                            content.includes(category),
                            `Missing category ${category} from generated signal schema`,
                        );
                    }
                    for (const removed of ['legacyId', 'basis', 'conversationContext']) {
                        assert.ok(!content.includes(removed), `Obsolete field ${removed} in generated signal schema`);
                    }
                }

                if (entityName === 'ReviewSession') {
                    assert.ok(
                        !content.includes('catalogVersion'),
                        'Obsolete catalogVersion field in review-session schema',
                    );
                    for (const field of ['userId', 'createdTier', 'status', 'visibility']) {
                        assert.ok(content.includes(field), `Missing ${field} from review-session schema`);
                    }
                    assert.ok(!content.includes('resultsSnapshot'), 'No results snapshot');
                }

                if (entityName === 'Source') {
                    for (const field of ['title', 'type', 'url', 'affiliations', 'lastReviewedCommitSha']) {
                        assert.ok(content.includes(field), `Missing ${field} from source schema`);
                    }
                    for (const removed of ['slug', 'year', 'authors', 'publisher']) {
                        assert.ok(
                            !content.includes(removed),
                            `Old bibliographic metadata ${removed} should not persist`,
                        );
                    }
                }
                if (entityName === 'ReviewSessionStatistic') {
                    for (const field of ['reviewSessionId', 'parameter', 'value', 'count']) {
                        assert.ok(content.includes(field), `Missing ${field} from review-session-statistics schema`);
                    }
                }
                if (entityName === 'SignalDelivery') {
                    for (const field of [
                        'idempotencyKey',
                        'issuanceFingerprint',
                        'isPremium',
                        'isReported',
                        'projectContext',
                        'reportedAt',
                    ]) {
                        assert.ok(content.includes(field), `Missing ${field} from signal delivery schema`);
                    }
                }
                if (entityName === 'ReviewProfile') {
                    for (const field of ['userId', 'revision', 'config']) {
                        assert.ok(content.includes(field), `Missing ${field} from review profile schema`);
                    }
                }
                if (entityName === 'ReviewCheck') {
                    for (const field of [
                        'reportedAt',
                        'checkedAt',
                        'withheld',
                        'skipped',
                        'userVerdict',
                        'fixStatus',
                        'userNote',
                        'deferred',
                        'wont-fix',
                        'fixed',
                        'not-applicable',
                        'false-positive',
                        'irrelevant',
                        'trivial',
                        'spam',
                    ]) {
                        assert.ok(content.includes(field), `Missing ${field} from generated review-check schema`);
                    }
                    assert.doesNotMatch(content, /userDecision|resolution|'pending'/);
                }
                if (entityName === 'User') {
                    for (const field of ['authIssuer', 'authSubject']) {
                        assert.ok(content.includes(field), `Missing ${field} from user schema`);
                    }
                }

                if (entityName === 'SignalProposal') {
                    for (const field of [
                        'reporterUserId',
                        'status',
                        'approvedSignalId',
                        'name',
                        'category',
                        'areas',
                        'problem',
                        'detection',
                    ]) {
                        assert.ok(content.includes(field), `Missing ${field} from signal-proposal schema`);
                    }
                }

                if (entityName === 'PlatformFeedback') {
                    for (const field of [
                        'userId',
                        'reporterProfileUserId',
                        'type',
                        'status',
                        'message',
                        'messageHash',
                        'idempotencyKey',
                    ]) {
                        assert.ok(content.includes(field), `Missing ${field} from platform feedback schema`);
                    }
                }

                if (entityName === 'Subscription') {
                    for (const field of ['userId', 'providerSubscriptionId', 'currentPeriodEnd', 'past_due']) {
                        assert.ok(content.includes(field), `Missing ${field} from subscription schema`);
                    }
                }
            }
        });
    });
});
