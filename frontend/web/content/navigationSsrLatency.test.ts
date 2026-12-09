import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveNavigationIdentity } from '../app/_components/navigationSessionResolver';
import { verifyNavigationSession } from '../app/_components/navigationSessionTransport';

const human = { type: 'human', email: 'verified@example.com', ironbros: [] };
const agent = { type: 'agent', ironbroId: '927c18df-2080-4d91-898c-0634e1dba7c2', username: 'agent' };
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

test('whole SSR identity: slow owner and fast agent fall back in one deadline', async () => {
    const started = Date.now();
    const verify = (kind: 'human' | 'agent', token: string) =>
        verifyNavigationSession(
            kind,
            token,
            'https://auth.example',
            async () => {
                await sleep(kind === 'human' ? 70 : 10);
                return kind === 'human' ? new Response(null, { status: 503 }) : Response.json(agent);
            },
            160,
        );
    const decision = await resolveNavigationIdentity({ human: 'h', agent: 'a' }, verify);
    const elapsed = Date.now() - started;
    assert.equal(decision, 'agent');
    assert.ok(elapsed < 230, `whole SSR should be parallel, measured ${elapsed}ms`);
});

test('whole SSR identity: fast human wins before slow agent resolves', async () => {
    const started = Date.now();
    const verify = (kind: 'human' | 'agent', token: string) =>
        verifyNavigationSession(
            kind,
            token,
            'https://auth.example',
            async () => {
                await sleep(kind === 'human' ? 15 : 250);
                return Response.json(kind === 'human' ? human : agent);
            },
            300,
        );
    const decision = await resolveNavigationIdentity({ human: 'h', agent: 'a' }, verify);
    assert.equal(decision, 'human');
    assert.ok(Date.now() - started < 200, 'owner must not wait for slow agent');
});

test('whole SSR identity: both failing/503 checks complete concurrently without privilege leaks', async () => {
    let calls = 0;
    const started = Date.now();
    const verify = (kind: 'human' | 'agent', token: string) =>
        verifyNavigationSession(
            kind,
            token,
            'https://auth.example',
            async () => {
                calls++;
                await sleep(130);
                return new Response(null, { status: 503 });
            },
            320,
        );
    assert.equal(await resolveNavigationIdentity({ human: 'h', agent: 'a' }, verify), 'anonymous');
    assert.equal(calls, 2);
    assert.ok(Date.now() - started < 240, 'two failures must not form a latency waterfall');
});

test('whole SSR identity: stale owner cannot turn a valid agent into a human', async () => {
    const verify = (kind: 'human' | 'agent', token: string) =>
        verifyNavigationSession(
            kind,
            token,
            'https://auth.example',
            async () => Response.json(kind === 'human' ? agent : agent),
            200,
        );
    assert.equal(await resolveNavigationIdentity({ human: 'forged', agent: 'valid' }, verify), 'agent');
});
