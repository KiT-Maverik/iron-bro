import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { signalSetSlugs, unresolvedSignalSetIds, isSignalSetSlug } from './index.js';

test('registry exactly matches the existing 57 seed modules', () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    const actual = readdirSync(dir).filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts') && file !== 'index.ts')
        .map((file) => file.slice(0, -3)).sort();
    assert.equal(signalSetSlugs.length, 57);
    assert.deepEqual([...signalSetSlugs].sort(), actual);
    assert.equal(new Set(signalSetSlugs).size, signalSetSlugs.length);
});

test('all set identifiers remain unresolved before database insert', () => {
    for (const slug of signalSetSlugs) {
        assert.equal(isSignalSetSlug(slug), true);
        assert.equal(unresolvedSignalSetIds[slug], null);
    }
    assert.equal(isSignalSetSlug('nonexistent-set'), false);
});
