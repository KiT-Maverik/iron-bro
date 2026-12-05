import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { signalSetSlugs, unresolvedSignalSetIds, isSignalSetSlug } from './index.js';
import { signalSetTypeValues } from '../../shared/db/src/constants/signalSet.constraints.js';
import { signalSetTypeBySlug } from '../setTypeAssignments.js';

test('registry exactly matches the existing 57 seed modules', () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    const actual = readdirSync(dir)
        .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts') && file !== 'index.ts')
        .map((file) => file.slice(0, -3))
        .sort();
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

test('every authored Signal Set seed omits all database-owned identifiers and membership arrays', async () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    for (const slug of signalSetSlugs) {
        const source = readFileSync(join(dir, slug + '.ts'), 'utf8');
        assert.equal(/^\s*id\s*:/m.test(source), false, slug + ': manually authored ID');
        assert.equal(/signalIds\s*:/.test(source), false, slug + ': legacy unchecked membership');
        assert.equal(
            /[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i.test(source),
            false,
            slug + ': committed UUID',
        );
        const { default: seed } = await import(`./${slug}.js`);
        assert.equal(seed.slug, slug);
        assert.equal(typeof seed.name, 'string');
        assert.ok(Object.keys(seed).every((key) => ['slug', 'name', 'description'].includes(key)));
    }
});

test('forbidden seed keys are actually detected by regex guards', () => {
    const authoredUuid = "const signalSet = { id: '11111111-1111-4111-8111-111111111111', slug: 'bad' }";
    const authoredArray = 'const signalSet = { signalIds: [] }';
    assert.match(authoredUuid, /\bid\s*:/);
    assert.match(authoredArray, /signalIds\s*:/);
    assert.doesNotMatch("const signalSet = { slug: 'good' }", /\bid\s*:/);
});

test('every seeded set has one explicit, supported editorial type', () => {
    assert.deepEqual(Object.keys(signalSetTypeBySlug).sort(), [...signalSetSlugs].sort());
    for (const slug of signalSetSlugs) {
        assert.ok(signalSetTypeValues.includes(signalSetTypeBySlug[slug]), slug + ': invalid type');
    }
    assert.equal(signalSetTypeBySlug['unclebob-signals'], 'legend');
    assert.equal(signalSetTypeBySlug['company-openai'], 'ai-providers');
    assert.equal(signalSetTypeBySlug['source-wcag'], 'standard');
    assert.equal(signalSetTypeBySlug['clean-code-1e'], 'book');
});
