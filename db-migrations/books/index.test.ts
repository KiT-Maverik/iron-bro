import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { signalSetSlugs } from '../signal-sets/index.js';

test('all 21 book seeds have unique slugs, canonical set references and no generated IDs', async () => {
    const expected = signalSetSlugs.filter(
        (slug) => !slug.startsWith('company-') && !slug.startsWith('source-') && slug !== 'unclebob-signals',
    );
    assert.equal(expected.length, 21);
    const files = readdirSync(dirname(fileURLToPath(import.meta.url)))
        .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
        .map((file) => file.slice(0, -3))
        .sort();
    assert.deepEqual(files, [...expected].sort());
    const slugs: string[] = [];
    for (const slug of expected) {
        const { default: seed } = await import(`./${slug}.js`);
        assert.equal(seed.slug, slug);
        assert.equal(seed.signalSetSlug, slug);
        assert.ok(!Object.keys(seed).some((key) => ['id', 'signalSetId', 'createdAt', 'updatedAt'].includes(key)));
        slugs.push(seed.slug);
    }
    assert.equal(new Set(slugs).size, 21);
});
