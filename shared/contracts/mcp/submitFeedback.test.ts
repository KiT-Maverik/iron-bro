import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { SubmitFeedback_Input_Schema, SubmitFeedback_Output_Schema } from './submitFeedback';
import { MCP_TOOL_DEFINITIONS } from './tools';

const idempotencyKey = '11111111-1111-4111-8111-111111111111';
const good = {
    type: 'bug',
    message: 'The MCP server returns an unexpected error for a valid request.',
    idempotencyKey,
};

test('accepts legitimate plain-text Iron Bro feedback including harmless code-like text', () => {
    assert.equal(SubmitFeedback_Input_Schema.safeParse(good).success, true);
    assert.equal(
        SubmitFeedback_Input_Schema.safeParse({
            ...good,
            message: 'Example: <div> is literally printed, not executed.',
        }).success,
        true,
    );
    assert.equal(SubmitFeedback_Input_Schema.safeParse({ ...good, type: 'feature_request' }).success, true);
    assert.equal(SubmitFeedback_Input_Schema.safeParse({ ...good, type: 'problem' }).success, true);
});

test('rejects malformed, excessive and privileged payloads', () => {
    for (const payload of [
        { ...good, type: 'security_override' },
        { ...good, message: 'short' },
        { ...good, message: 'a'.repeat(5001) },
        { ...good, message: 'Valid text with a null byte \u0000 inside.' },
        { ...good, idempotencyKey: 'not-a-uuid' },
        { ...good, userId: idempotencyKey },
        { ...good, reporterProfileUserId: idempotencyKey },
        { ...good, status: 'resolved' },
        { ...good, reviewSessionId: idempotencyKey },
    ])
        assert.equal(SubmitFeedback_Input_Schema.safeParse(payload).success, false);
});

test('tool JSON schema and receipt are minimal, agent-discoverable and private', () => {
    const definition = MCP_TOOL_DEFINITIONS.submit_feedback;
    assert.equal(definition.name, 'submit_feedback');
    assert.match(definition.description, /Iron Bro itself/);
    const schema = z.toJSONSchema(definition.inputSchema, { io: 'input' });
    assert.deepEqual(Object.keys(schema.properties ?? {}).sort(), ['idempotencyKey', 'message', 'type']);
    assert.equal(
        SubmitFeedback_Output_Schema.safeParse({ feedbackId: idempotencyKey, status: 'accepted', deduplicated: false })
            .success,
        true,
    );
    assert.equal(
        SubmitFeedback_Output_Schema.safeParse({ feedbackId: idempotencyKey, status: 'resolved', deduplicated: false })
            .success,
        false,
    );
});
