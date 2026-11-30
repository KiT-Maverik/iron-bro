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

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        test('generates schemas for all three persisted entities', async () => {
            const { stdout } = await execFileAsync(npxCommand, ['tsx', scriptPath], {
                cwd: packageRoot,
            });

            assert.match(stdout, /Generated 6 standalone Zod schemas\./);
            assert.match(stdout, /Wrote 3 generated schema files to/);

            for (const [fileName, entityName] of [
                ['signal.schema.ts', 'Signal'],
                ['reviewSession.schema.ts', 'ReviewSession'],
                ['reviewCheck.schema.ts', 'ReviewCheck'],
            ] as const) {
                const content = await readFile(
                    path.join(packageRoot, 'src/schemas/generated', fileName),
                    'utf8',
                );

                assert.match(content, new RegExp(`export const ${entityName}_Insert_Schema =`));
                assert.match(content, new RegExp(`export const ${entityName}_Select_Schema =`));
                assert.doesNotMatch(content, /@satisfies</);
                assert.match(content, /\.strict\(\);/);

                if (entityName === 'Signal') {
                    for (const category of ['architecture', 'ci', 'context', 'dependencies', 'documentation', 'frontend', 'github', 'mcp', 'security', 'skills', 'testing', 'tooling', 'types']) {
                        assert.ok(content.includes(category), `Missing category ${category} from generated signal schema`);
                    }
                    for (const removed of ['legacyId', 'basis', 'conversationContext']) {
                        assert.ok(!content.includes(removed), `Obsolete field ${removed} in generated signal schema`);
                    }
                }

                if (entityName === 'ReviewSession') {
                    assert.ok(!content.includes('catalogVersion'), 'Obsolete catalogVersion field in review-session schema');
                }

                if (entityName === 'ReviewCheck') {
                    for (const field of ['userVerdict', 'fixStatus', 'userNote', 'deferred', 'wont-fix', 'fixed', 'not-applicable', 'false-positive', 'irrelevant', 'trivial', 'spam']) {
                        assert.ok(content.includes(field), `Missing ${field} from generated review-check schema`);
                    }
                    assert.doesNotMatch(content, /userDecision|resolution|'pending'/);
                }
            }
        });
    });
});
