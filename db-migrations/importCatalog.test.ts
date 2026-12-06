import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeTrustedSignalSeed, requireSetId, validateSetMemberships } from './importCatalog.js';
import { signalSetSlugs, unresolvedSignalSetIds } from './signal-sets/index.js';

test('known set slugs resolve only after database returned a UUID', () => {
    assert.equal(signalSetSlugs.length, 57);
    assert.throws(() => requireSetId(unresolvedSignalSetIds as never, 'company-google'), /Unresolved/);
    assert.equal(
        requireSetId({ 'company-google': '11111111-1111-4111-8111-111111111111' } as never, 'company-google'),
        '11111111-1111-4111-8111-111111111111',
    );
    assert.throws(() => requireSetId({ 'company-google': '1' } as never, 'company-google'), /invalid/);
    assert.throws(() => requireSetId({} as never, 'not-a-set' as never), /invalid/);
});

test('memberships allow zero, one or many without duplicate links', () => {
    assert.deepEqual(validateSetMemberships([]), []);
    assert.deepEqual(validateSetMemberships(['clean-code-1e', 'company-google', 'clean-code-1e']), [
        'clean-code-1e',
        'company-google',
    ]);
    assert.throws(() => validateSetMemberships(['non-existent-set']), /Unknown/);
});

test('legacy trusted seed key is converted without changing any signal content', () => {
    const old = { slug: 'example', remediation: 'Existing verbatim recommendation text', problem: 'Original problem' };
    const converted = normalizeTrustedSignalSeed(old);
    assert.deepEqual(converted, {
        slug: 'example',
        recommendations: 'Existing verbatim recommendation text',
        problem: 'Original problem',
    });
    assert.equal(Object.hasOwn(old, 'remediation'), true, 'input catalog remains unchanged');
    assert.deepEqual(normalizeTrustedSignalSeed(converted), converted);
    assert.throws(() => normalizeTrustedSignalSeed({ ...old, recommendations: 'conflict' }), /Ambiguous signal seed/);
});
