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

            assert.match(stdout, /Generated 20 standalone Zod schemas\./);
            assert.match(stdout, /Wrote 10 generated schema files to/);

            for (const [fileName, entityName] of [
                ['signal.schema.ts', 'Signal'],
                ['signalSet.schema.ts', 'SignalSet'],
                ['book.schema.ts', 'Book'],
                ['signalBook.schema.ts', 'SignalBook'],
                ['reporterProfile.schema.ts', 'ReporterProfile'],
                ['reviewSession.schema.ts', 'ReviewSession'],
                ['reviewCheck.schema.ts', 'ReviewCheck'],
                ['user.schema.ts', 'User'],
                ['signalProposal.schema.ts', 'SignalProposal'],
                ['subscription.schema.ts', 'Subscription'],
            ] as const) {
                const content = await readFile(path.join(packageRoot, 'src/schemas/generated', fileName), 'utf8');

                assert.match(content, new RegExp(`export const ${entityName}_Insert_Schema =`));
                assert.match(content, new RegExp(`export const ${entityName}_Select_Schema =`));
                assert.doesNotMatch(content, /@satisfies</);
                assert.match(content, /\.strict\(\);/);

                if (entityName === 'Signal' || entityName === 'SignalProposal') {
                    for (const field of ['category', 'areas', 'architectureStyles', 'supportingPublications', 'reporter']) {
                        assert.ok(content.includes(field), `Missing ${field} from generated ${entityName} schema`);
                    }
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
                    for (const field of ['userId', 'isPremium', 'isReported', 'projectContext', 'reportedAt']) {
                        assert.ok(content.includes(field), `Missing ${field} from review-session schema`);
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

                if (entityName === 'Subscription') {
                    for (const field of ['userId', 'providerSubscriptionId', 'currentPeriodEnd', 'past_due']) {
                        assert.ok(content.includes(field), `Missing ${field} from subscription schema`);
                    }
                }
            }
        });
    });
});
