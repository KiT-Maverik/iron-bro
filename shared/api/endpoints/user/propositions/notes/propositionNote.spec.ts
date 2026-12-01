import type { Id } from '@art/contracts';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import {
    createPropositionNote_ResponsePayload,
    getPropositionNote_ResponsePayload,
    listPropositionNotes_ResponsePayload,
    updatePropositionNote_ResponsePayload,
} from '@art/contracts';
import { propositionNotesFactory } from '@art/factories';

import { parseContract } from '@utils';

import { createPropositionNote } from './createPropositionNote';
import { deletePropositionNote } from './deletePropositionNote';
import { getPropositionNote } from './getPropositionNote';
import { listPropositionNotes } from './listPropositionNotes';
import { updatePropositionNote } from './updatePropositionNote';

describe('Proposition notes API contracts', () => {
    let propositionId: Id;
    let propositionNoteId: Id | null = null;

    beforeAll(async () => {
        const createRequest = propositionNotesFactory.makeCreateRequest();
        propositionId = createRequest.propositionId;
        const createResponse = await createPropositionNote(propositionId, createRequest);
        const createdNote = parseContract(createPropositionNote_ResponsePayload, createResponse.data);

        propositionNoteId = createdNote.id;
    });

    afterAll(async () => {
        if (!propositionNoteId) {
            return;
        }

        await deletePropositionNote(propositionNoteId);
    });

    it('listPropositionNotes', async () => {
        const response = await listPropositionNotes(propositionId);
        const parsedResponse = parseContract(listPropositionNotes_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.length).toBeGreaterThan(0);
        expect(parsedResponse.some((note) => note.id === propositionNoteId)).toBe(true);
    }, 15000);

    it('getPropositionNote', async () => {
        expect(propositionNoteId).not.toBeNull();

        const response = await getPropositionNote(propositionNoteId as Id);
        const parsedResponse = parseContract(getPropositionNote_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.id).toBe(propositionNoteId);
    }, 15000);

    it('createPropositionNote', async () => {
        const createRequest = propositionNotesFactory.makeCreateRequest({
            propositionId,
        });
        const response = await createPropositionNote(propositionId, createRequest);
        const parsedResponse = parseContract(createPropositionNote_ResponsePayload, response.data);

        try {
            expect([201]).toContain(response.status);
            expect(parsedResponse.id).toBeTruthy();
        } finally {
            await deletePropositionNote(parsedResponse.id);
        }
    }, 15000);

    it('updatePropositionNote', async () => {
        expect(propositionNoteId).not.toBeNull();

        const updateRequest = propositionNotesFactory.makeUpdateRequest({
            message: 'Updated factory proposition note',
        });
        const response = await updatePropositionNote(propositionNoteId as Id, updateRequest);
        const parsedResponse = parseContract(updatePropositionNote_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.id).toBe(propositionNoteId);
        expect(parsedResponse.message).toBe(updateRequest.message);
    }, 15000);

    it('deletePropositionNote', async () => {
        const created = parseContract(
            createPropositionNote_ResponsePayload,
            (await createPropositionNote(propositionId, propositionNotesFactory.makeCreateRequest({ propositionId })))
                .data,
        );

        const response = await deletePropositionNote(created.id);

        expect([204]).toContain(response.status);
    }, 15000);
});
