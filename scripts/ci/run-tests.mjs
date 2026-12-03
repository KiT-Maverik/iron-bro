import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const patterns = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).workspaces;
const ignored = new Set(['node_modules', 'dist', '.next', 'coverage', '.turbo', '.git']);

function discover(directory, relative = '') {
    const files = [];
    for (const entry of readdirSync(join(directory, relative), { withFileTypes: true })) {
        const path = relative ? `${relative}/${entry.name}` : entry.name;
        if (entry.isDirectory() && !ignored.has(entry.name)) files.push(...discover(directory, path));
        else if (entry.isFile() && /\.test\.tsx?$/.test(entry.name)) files.push(path);
    }
    return files.sort();
}

let total = 0;
let failed = false;
for (const pattern of patterns) {
    const base = join(root, pattern.slice(0, -2));
    for (const entry of readdirSync(base, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const directory = join(base, entry.name);
        if (!existsSync(join(directory, 'package.json'))) continue;
        const files = discover(directory);
        if (files.length === 0) continue;
        total += files.length;
        console.log(`\nRunning ${files.length} test files in ${pattern.slice(0, -2)}/${entry.name}`);
        const result = spawnSync(process.execPath, ['--import', 'tsx', '--test', '--test-reporter=dot', ...files], {
            cwd: directory,
            env: { ...process.env, NODE_ENV: 'test' },
            stdio: 'inherit',
        });
        if (result.error) {
            console.error(result.error);
            failed = true;
        } else if (result.status !== 0) {
            console.error(`Tests failed in ${directory} (exit ${result.status ?? 'signal'})`);
            failed = true;
        }
    }
}

// Editorial catalog seeds live outside npm workspaces; include their tests explicitly.
const editorialDir = join(root, 'db-migrations');
const editorialTests = discover(editorialDir);
if (editorialTests.length) {
    total += editorialTests.length;
    console.log(`\nRunning ${editorialTests.length} editorial catalog tests`);
    const result = spawnSync(
        process.execPath,
        ['--import', 'tsx', '--test', '--test-reporter=dot', ...editorialTests],
        {
            cwd: editorialDir,
            env: { ...process.env, NODE_ENV: 'test' },
            stdio: 'inherit',
        },
    );
    if (result.error || result.status !== 0) {
        console.error('Editorial catalog tests failed');
        failed = true;
    }
}

if (total === 0) {
    console.error('No test files discovered; refusing to treat the suite as passing');
    process.exitCode = 1;
} else {
    console.log(`\nDiscovered ${total} test files across active workspaces`);
    if (failed) process.exitCode = 1;
}
