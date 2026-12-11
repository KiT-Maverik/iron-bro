import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { readRewards, mutateRewards } from '../app/api/account/rewards/_lib/handler';

const origin = 'https://ironbro.dev';
const owner = 'ibh_' + 'a'.repeat(43);
const id = '1b2c3d4e-51ad-4c77-8a61-72b35391d3bc';
const requestKey = '86ef86cf-d251-4b2a-98dc-073e4ba8f272';
const never = async (): Promise<Response> => {
    throw new Error('Backend must not be called');
};
const ownerCookie = 'ironbro_meatbag_session';
const cookie = ownerCookie + '=' + owner;

function read(admin = false, validCookie = true) {
    return new NextRequest(origin + '/api/account/rewards' + (admin ? '/admin' : ''), {
        headers: validCookie ? { cookie } : {},
    });
}
function form(action: string, fields: Record<string, string>, options: {
    origin?: string; cookie?: string; contentType?: string; extra?: Record<string, string>;
} = {}) {
    return new NextRequest(origin + '/api/account/rewards/' + action, {
        method: 'POST',
        headers: {
            origin: options.origin ?? origin,
            cookie: options.cookie ?? cookie,
            'content-type': options.contentType ?? 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ ...fields, ...options.extra }),
    });
}

test('reward BFF forbids agent/anonymous reads, invalid actions and cross-origin mutations', async () => {
    assert.equal((await readRewards(read(false, false), false, { ownerCookie, backend: never })).status, 401);
    assert.equal((await mutateRewards(form('submit', { taskId: id, proof: 'https://example.test' }, {
        origin: 'https://attacker.example',
    }), 'submit', false, { ownerCookie, backend: never })).status, 403);
    assert.equal((await mutateRewards(form('submit', { taskId: id, proof: 'https://example.test' }, {
        cookie: '',
    }), 'submit', false, { ownerCookie, backend: never })).status, 401);
    assert.equal((await mutateRewards(form('made-up', { taskId: id }), 'made-up', false, { ownerCookie, backend: never })).status, 404);
    assert.equal((await mutateRewards(form('issue', { meatbagId: id, requestKey }), 'issue', false, { ownerCookie, backend: never })).status, 404);
    assert.equal((await mutateRewards(form('submit', { taskId: id, proof: 'valid' }), 'submit', true, { ownerCookie, backend: never })).status, 404);
});

test('task submissions require meaningful social evidence and reject unknown or duplicate fields', async () => {
    const good: Record<string, string> = { taskId: id, proof: '  https://example.test/post  ' };
    const invalidSubmissions: Record<string, string>[] = [
        { taskId: id, proof: '' }, { taskId: id, proof: '  ' },
        { taskId: id, proof: 'x' }, { taskId: 'not-a-uuid', proof: 'valid post' },
        { taskId: id, proof: 'valid', extra: 'unknown' },
    ];
    for (const invalid of invalidSubmissions) {
        assert.equal((await mutateRewards(form('submit', invalid), 'submit', false, { ownerCookie, backend: never })).status, 400);
    }
    const calls: unknown[] = [];
    const backend = async (path: string, body?: unknown, token?: string): Promise<Response> => {
        calls.push({ path, body, token });
        return Response.json({ submissionId: id, status: 'pending' });
    };
    const response = await mutateRewards(form('submit', good), 'submit', false, { ownerCookie, backend });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual(calls, [{ path: '/api/web/owner/rewards/submit', body: {
        taskId: id, proof: 'https://example.test/post',
    }, token: owner }]);
});

test('coupon code redemption requires an idempotency UUID and forwards it unchanged', async () => {
    assert.equal(
        (await mutateRewards(
            form('code', { code: 'IB-E2E-TEST' }), 'code', false, { ownerCookie, backend: never },
        )).status,
        400,
    );
    const seen: unknown[] = [];
    const backend = async (path: string, body?: unknown) => {
        seen.push({ path, body });
        return Response.json({ couponId: id });
    };
    const response = await mutateRewards(
        form('code', { code: 'IB-E2E-TEST', requestKey }), 'code', false, { ownerCookie, backend },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(seen, [{
        path: '/api/web/owner/rewards/code', body: { code: 'IB-E2E-TEST', requestKey },
    }]);
});

test('coupon claiming validates IDs and only projects expected backend output', async () => {
    assert.equal((await mutateRewards(form('claim', { couponId: 'invalid' }), 'claim', false, { ownerCookie, backend: never })).status, 400);
    const backend = async (): Promise<Response> => Response.json({ restored: true });
    const response = await mutateRewards(form('claim', { couponId: id }), 'claim', false, { ownerCookie, backend });
    assert.deepEqual(await response.json(), { restored: true });
    const leaky = async (): Promise<Response> => Response.json({ restored: true, internal: 'private' });
    assert.equal((await mutateRewards(form('claim', { couponId: id }), 'claim', false, { ownerCookie, backend: leaky })).status, 503);
});

test('admin grant needs its idempotency key; backend denial stays denied', async () => {
    assert.equal((await mutateRewards(form('admin/issue', { meatbagId: id }), 'issue', true, { ownerCookie, backend: never })).status, 400);
    const deny = async (): Promise<Response> => Response.json({ code: 'OWNER_STEPUP_REQUIRED' }, { status: 403 });
    assert.equal((await mutateRewards(form('admin/issue', { meatbagId: id, requestKey }), 'issue', true, { ownerCookie, backend: deny })).status, 403);
    const calls: unknown[] = [];
    const ok = async (path: string, body?: unknown): Promise<Response> => {
        calls.push({ path, body });
        return Response.json({ couponId: id });
    };
    assert.equal((await mutateRewards(form('admin/issue', { meatbagId: id, requestKey }), 'issue', true, { ownerCookie, backend: ok })).status, 200);
    assert.deepEqual(calls, [{ path: '/api/web/owner/rewards/admin/issue', body: { meatbagId: id, requestKey } }]);
});

test('admin audit is private and backend output schemas strip unexpected personal fields', async () => {
    const backend = async (): Promise<Response> => Response.json({
        submissions: [], codes: [], redemptions: [], claims: [],
    });
    const resp = await readRewards(read(true), true, { ownerCookie, backend });
    assert.equal(resp.status, 200);
    assert.deepEqual(await resp.json(), { submissions: [], codes: [], redemptions: [], claims: [] });
    assert.equal(resp.headers.get('cache-control'), 'private, no-store');
    const invalid = async (): Promise<Response> => Response.json({
        submissions: [], codes: [], redemptions: [], rawCodes: ['IB-SECRET'],
    });
    assert.equal((await readRewards(read(true), true, { ownerCookie, backend: invalid })).status, 503);
});
