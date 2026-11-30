import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { describe, test } from 'node:test';

const execFileAsync = promisify(execFile);
const scriptDirectory = path.resolve(import.meta.dirname);
const packageRoot = path.resolve(scriptDirectory, '../..');
const scriptPath = path.join(scriptDirectory, 'generateSafeSchemas.utils.ts');
const generatedSignalSchemaPath = path.join(packageRoot, 'src/schemas/generated/signal.schema.ts');
const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        test('runs successfully and rewrites generated schema files', async () => {
            const { stdout } = await execFileAsync(npxCommand, ['tsx', scriptPath], {
                cwd: packageRoot,
            });

            assert.match(stdout, /Generated \d+ standalone Zod schemas\./);
            assert.match(stdout, /Wrote \d+ generated schema files to/);

            await access(generatedSignalSchemaPath);
            const signalSchemaContent = await readFile(generatedSignalSchemaPath, 'utf8');

            assert.match(signalSchemaContent, /export const Signal_Insert_Schema =/);
            assert.doesNotMatch(signalSchemaContent, /@satisfies</);
            assert.match(signalSchemaContent, /\.strict\(\);/);
        });
    });
});
