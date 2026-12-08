import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import {
    ProposeSignalPublication_Input_Schema,
    ProposeSignalPublication_Output_Schema,
} from './proposeSignalPublication';

const input = {
    signalProposalId: '11111111-1111-4111-8111-111111111111',
    publication: { type: 'book', title: 'A Programming Book', url: 'https://example.org/book' },
    relevance: 'Chapter four describes this exact repeated engineering problem.',
    attributeToMyAccount: false,
    idempotencyKey: '22222222-2222-4222-8222-222222222222',
};

test('accepts publication references for a pending signal proposal', () => {
    assert.equal(ProposeSignalPublication_Input_Schema.safeParse(input).success, true);
    assert.equal(
        ProposeSignalPublication_Input_Schema.safeParse({
            ...input,
            signalProposalId: undefined,
            signalId: input.signalProposalId,
        }).success,
        true,
    );
    assert.equal(
        ProposeSignalPublication_Input_Schema.safeParse({ ...input, unrelatedUserId: input.signalProposalId }).success,
        false,
    );
    assert.equal(
        ProposeSignalPublication_Input_Schema.safeParse({
            ...input,
            publication: { ...input.publication, type: 'website' },
        }).success,
        false,
    );
    assert.equal(ProposeSignalPublication_Input_Schema.safeParse({ ...input, relevance: 'vague' }).success, false);
    assert.equal(z.toJSONSchema(ProposeSignalPublication_Input_Schema, { io: 'input' }).type, 'object');
    assert.equal(z.toJSONSchema(ProposeSignalPublication_Output_Schema, { io: 'output' }).type, 'object');
});
