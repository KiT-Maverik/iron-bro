import type { Id } from '@art/contracts';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import {
    createArt_ResponsePayload,
    getArt_ResponsePayload,
    listArts_ResponsePayload,
    updateArt_ResponsePayload,
} from '@art/contracts';
import { artsFactory } from '@art/factories';

import { parseContract } from '@utils';

import { createArt } from './createArt';
import { deleteArt } from './deleteArt';
import { getArt } from './getArt';
import { listArts } from './listArts';
import { updateArt } from './updateArt';

describe('Arts API contracts', () => {
    let artId: Id | null = null;

    beforeAll(async () => {
        const createResponse = await createArt(artsFactory.makeCreateRequest());
        const createdArt = parseContract(createArt_ResponsePayload, createResponse.data);

        artId = createdArt.id;
    });

    afterAll(async () => {
        if (!artId) {
            return;
        }

        await deleteArt(artId);
    });

    it('listArts', async () => {
        const response = await listArts();
        const parsedResponse = parseContract(listArts_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.length).toBeGreaterThan(0);
        expect(parsedResponse.some((art) => art.id === artId)).toBe(true);
    }, 15000);

    it('getArt', async () => {
        const listResponse = await listArts();
        const listedArts = parseContract(listArts_ResponsePayload, listResponse.data);
        const artFromList = listedArts.at(0);

        expect(artFromList).toBeTruthy();

        const response = await getArt((artFromList as { id: Id }).id);
        const parsedResponse = parseContract(getArt_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.id).toBe((artFromList as { id: Id }).id);
        expect(parsedResponse).not.toHaveProperty('authorId');
        expect(parsedResponse).not.toHaveProperty('ownerId');
        expect(parsedResponse.author.id).toBeTruthy();
        expect(parsedResponse.author.displayName).toBeTruthy();
        expect(parsedResponse.owner.id).toBeTruthy();
        expect(parsedResponse.owner.displayName).toBeTruthy();
    }, 15000);

    it('createArt', async () => {
        const response = await createArt(artsFactory.makeCreateRequest());
        const parsedResponse = parseContract(createArt_ResponsePayload, response.data);

        try {
            expect(response.status).toBe(201);
            expect(parsedResponse.id).toBeTruthy();
        } finally {
            await deleteArt(parsedResponse.id);
        }
    }, 15000);

    it('updateArt', async () => {
        expect(artId).not.toBeNull();

        const updateRequest = artsFactory.makeUpdateRequest({
            title: 'Updated factory art title',
        });
        const response = await updateArt(artId as Id, updateRequest);
        const parsedResponse = parseContract(updateArt_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.id).toBe(artId);
        expect(parsedResponse.title).toBe(updateRequest.title);
    }, 15000);

    it('deleteArt', async () => {
        const created = parseContract(
            createArt_ResponsePayload,
            (await createArt(artsFactory.makeCreateRequest())).data,
        );

        const response = await deleteArt(created.id);

        expect([204]).toContain(response.status);
    }, 15000);
});
