import type { Id } from '@art/contracts';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import {
    createProposition_ResponsePayload,
    getProposition_ResponsePayload,
    listPropositions_ResponsePayload,
    updateProposition_ResponsePayload,
} from '@art/contracts';
import { propositionsFactory } from '@art/factories';

import { parseContract } from '@utils';

import { createProposition } from './createProposition';
import { deleteProposition } from './deleteProposition';
import { getProposition } from './getProposition';
import { listPropositions } from './listPropositions';
import { updateProposition } from './updateProposition';

describe('Propositions API contracts', () => {
    let propositionId: Id | null = null;

    beforeAll(async () => {
        const createResponse = await createProposition(propositionsFactory.makeCreateRequest());
        const createdProposition = parseContract(createProposition_ResponsePayload, createResponse.data);

        propositionId = createdProposition.id;
    });

    afterAll(async () => {
        if (!propositionId) {
            return;
        }

        await deleteProposition(propositionId);
    });

    it('listPropositions', async () => {
        const response = await listPropositions();
        const parsedResponse = parseContract(listPropositions_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.length).toBeGreaterThan(0);
        expect(parsedResponse.some((proposition) => proposition.id === propositionId)).toBe(true);
    }, 15000);

    it('getProposition', async () => {
        expect(propositionId).not.toBeNull();

        const response = await getProposition(propositionId as Id);
        const parsedResponse = parseContract(getProposition_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.id).toBe(propositionId);
    }, 15000);

    it('createProposition', async () => {
        const response = await createProposition(propositionsFactory.makeCreateRequest());
        const parsedResponse = parseContract(createProposition_ResponsePayload, response.data);

        try {
            expect([201]).toContain(response.status);
            expect(parsedResponse.id).toBeTruthy();
        } finally {
            await deleteProposition(parsedResponse.id);
        }
    }, 15000);

    it('updateProposition', async () => {
        expect(propositionId).not.toBeNull();

        const updateRequest = propositionsFactory.makeUpdateRequest({
            status: 'pending',
        });
        const response = await updateProposition(propositionId as Id, updateRequest);
        const parsedResponse = parseContract(updateProposition_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.id).toBe(propositionId);
        expect(parsedResponse.status).toBe(updateRequest.status);
    }, 15000);

    it('deleteProposition', async () => {
        const created = parseContract(
            createProposition_ResponsePayload,
            (await createProposition(propositionsFactory.makeCreateRequest())).data,
        );

        const response = await deleteProposition(created.id);

        expect([204]).toContain(response.status);
    }, 15000);
});
