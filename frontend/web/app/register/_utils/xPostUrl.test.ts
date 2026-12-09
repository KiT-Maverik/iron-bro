import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseXPostId } from './xPostUrl';

const id = '1234567890123456789';
test('extract post ID and strip tracking query and fragment', () => {
    assert.equal(parseXPostId('https://x.com/handle/status/' + id + '?s=20&utm_campaign=test#fragment'), id);
    assert.equal(parseXPostId('https://twitter.com/USER_1/status/' + id + '/'), id);
    assert.equal(parseXPostId('https://mobile.twitter.com/handle/status/' + id), id);
});
test('reject unsafe protocols, hosts, ports, credentials and paths', () => {
    const invalid = [
        'http://x.com/user/status/' + id,
        'javascript:alert(1)',
        'https://x.com.evil.test/user/status/' + id,
        'https://notx.com/user/status/' + id,
        'https://x.com@evil.test/user/status/' + id,
        'https://any:x@x.com/user/status/' + id,
        'https://x.com:443/user/status/' + id,
        'https://x.com/user/status/123',
        'https://x.com/user/status/' + id + '/anything',
        'https://x.com/a%2Fb/status/' + id,
        'https://x.com/user/statuse/' + id,
        'https://x.com//user/status/' + id,
        'https://x.com/verylongusername1234/status/' + id,
        'https://x.com\\@evil.test/user/status/' + id,
        'https://x.com/user/status/12345678901234567x9',
        'https://x.com/user/status/' + id + '?a=1\nb=2',
        ' https://x.com/user/status/' + id,
    ];
    for (const link of invalid) assert.throws(() => parseXPostId(link), /Invalid X link/, link);
});
