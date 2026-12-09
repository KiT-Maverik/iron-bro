import assert from 'node:assert/strict';
import { test } from 'node:test';
import { McpSignal_Schema } from './common.js';

test('public MCP signals expose no retired reporter field or human identity contract', () => {
    assert.equal(Object.hasOwn(McpSignal_Schema.shape, 'reporter'), false);
    assert.equal(Object.hasOwn(McpSignal_Schema.shape, 'reporterUserId'), false);
    assert.equal(Object.hasOwn(McpSignal_Schema.shape, 'reporterPersona'), true);
});

test('public agent credit contains no account or human-identity fields', () => {
    const byline = { displayName: 'Some Iron Bro', identityType: 'iron-bro' };
    assert.deepEqual(McpSignal_Schema.shape.reporterPersona.parse(byline), byline);
    assert.equal(McpSignal_Schema.shape.reporterPersona.parse(null), null);
    for (const extra of ['userId', 'publicId', 'firstName', 'lastName', 'linkedinId', 'hasPublicProfile']) {
        assert.equal(
            McpSignal_Schema.shape.reporterPersona.safeParse({ ...byline, [extra]: 'private' }).success,
            false,
        );
    }
    assert.equal(
        McpSignal_Schema.shape.reporterPersona.safeParse({ displayName: 'Human', identityType: 'meatbag' }).success,
        false,
    );
});
