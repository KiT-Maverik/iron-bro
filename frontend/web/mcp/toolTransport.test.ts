import assert from 'node:assert/strict';
import { test } from 'node:test';
import { requireMcpApiContext } from './toolTransport';
test('no identity bypass without verified MCP authInfo', () => {
    assert.throws(() => requireMcpApiContext(), /verified MCP user identity/);
    assert.throws(
        () => requireMcpApiContext({ http: { authInfo: { extra: { userId: 'invalid' } } } }),
        /verified MCP user identity/,
    );
});
