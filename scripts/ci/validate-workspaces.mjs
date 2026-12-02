import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const pkg = readJson(join(root, 'package.json'));
const lock = readJson(join(root, 'package-lock.json'));
const names = new Set();
let count = 0;

assert.equal(lock.packages[''].name, pkg.name, 'Root lockfile name mismatch');
assert.deepEqual(lock.packages[''].workspaces, pkg.workspaces, 'Workspace patterns are out of sync');
assert.deepEqual(lock.packages[''].dependencies ?? {}, pkg.dependencies ?? {}, 'Root dependencies are out of sync');
assert.deepEqual(
    lock.packages[''].devDependencies ?? {},
    pkg.devDependencies ?? {},
    'Root dev dependencies are out of sync',
);

for (const pattern of pkg.workspaces) {
    assert.ok(pattern.endsWith('/*'), `Unsupported workspace pattern: ${pattern}`);
    const dir = resolve(root, pattern.slice(0, -2));
    const workspaces = readdirSync(dir, { withFileTypes: true }).filter(
        (entry) => entry.isDirectory() && existsSync(join(dir, entry.name, 'package.json')),
    );

    assert.ok(workspaces.length > 0, `No workspaces found for ${pattern}`);
    for (const entry of workspaces) {
        const path = `${pattern.slice(0, -1)}${entry.name}`;
        const manifest = readJson(join(root, path, 'package.json'));
        assert.ok(manifest.name && !names.has(manifest.name), `Missing or duplicate workspace name: ${path}`);
        names.add(manifest.name);
        assert.equal(lock.packages[path]?.name, manifest.name, `Lockfile workspace mismatch: ${path}`);
        assert.equal(lock.packages[path]?.version, manifest.version, `Lockfile workspace version mismatch: ${path}`);
        const link = lock.packages[`node_modules/${manifest.name}`];
        assert.ok(link?.link && link.resolved === path, `Missing workspace link in lockfile: ${path}`);
        count++;
    }
}

assert.ok(!existsSync(join(root, 'frontend/gallery')), 'Retired Gallery directory must not return');
assert.ok(
    !Object.keys(lock.packages).some((path) => path.includes('frontend/gallery') || path.includes('@iron-bro/gallery')),
    'Retired Gallery remains in lockfile',
);
console.log(`Workspace manifests and lockfile valid: ${count} packages`);
