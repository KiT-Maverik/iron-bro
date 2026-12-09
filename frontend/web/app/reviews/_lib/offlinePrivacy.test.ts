import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('offline viewer file contents never enter a network or persistence API', () => {
    const client = readFileSync(new URL('../viewer/OfflineReviewViewer.tsx', import.meta.url), 'utf8');
    const page = readFileSync(new URL('../viewer/page.tsx', import.meta.url), 'utf8');
    for (const forbidden of [
        'fetch(',
        'sendBeacon(',
        'localStorage',
        'sessionStorage',
        'XMLHttpRequest',
        'indexedDB',
    ]) {
        assert.ok(!client.includes(forbidden), 'offline client may not call ' + forbidden);
    }
    assert.ok(client.includes('readPortableReview('));
    assert.ok(page.includes("reviewWebFetch('/api/web/me')"));
    assert.ok(!page.includes('file.text('), 'server page never reads uploaded local files');
});
