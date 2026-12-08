import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const baseBranch = process.env.FORMAT_BASE_BRANCH || process.env.GITHUB_BASE_REF;
const before = process.env.CI_PREVIOUS_SHA;
const write = process.argv.includes('--write');

let range;
if (baseBranch) {
    // A PR may contain many commits: check the full diff from the target's merge base.
    range = `origin/${baseBranch}...HEAD`;
} else if (before && !/^0+$/.test(before)) {
    // A branch push checks exactly the files modified by that push.
    range = `${before}..HEAD`;
} else {
    // A convenient local fallback; CI on master always supplies event.before.
    range = 'HEAD^..HEAD';
}

const changed = execFileSync('git', ['diff', '--name-only', '-z', '--diff-filter=ACMRT', range], {
    cwd: root,
    encoding: 'utf8',
})
    .split('\0')
    .filter(Boolean)
    .filter((path) => existsSync(join(root, path)));

if (changed.length === 0) {
    console.log('No added or modified files to format-check.');
    process.exit(0);
}

console.log(`Prettier ${write ? 'write' : 'check'} for ${changed.length} changed files (${range})`);
const prettier = join(root, 'node_modules', '.bin', 'prettier');
let failures = 0;
for (let index = 0; index < changed.length; index += 100) {
    const files = changed.slice(index, index + 100);
    const result = spawnSync(
        prettier,
        [write ? '--write' : '--check', '--log-level', 'warn', '--ignore-unknown', ...files],
        {
            cwd: root,
            stdio: 'inherit',
        },
    );
    if (result.error) {
        console.error(result.error);
        failures += 1;
    } else if (result.status !== 0) {
        failures += 1;
    }
}
if (failures && !write) {
    // Show the precise expected formatting changes for actionable CI feedback.
    // This runs only after a failed check, on the disposable CI checkout.
    for (let index = 0; index < changed.length; index += 100) {
        const files = changed.slice(index, index + 100);
        spawnSync(prettier, ['--write', '--log-level', 'silent', '--ignore-unknown', ...files], {
            cwd: root,
            stdio: 'pipe',
        });
    }
    console.error('Prettier formatting diff (apply these changes locally):');
    spawnSync('git', ['diff', '--no-ext-diff', '--', ...changed], { cwd: root, stdio: 'inherit' });
}
if (failures) process.exitCode = 1;
