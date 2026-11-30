import type { Id } from '@art/contracts';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import {
    createOffer_ResponsePayload,
    getOffer_ResponsePayload,
    listOffers_ResponsePayload,
    updateOffer_ResponsePayload,
} from '@art/contracts';
import { offersFactory } from '@art/factories';

import { parseContract } from '@utils';

import { createOffer } from './createOffer';
import { deleteOffer } from './deleteOffer';
import { getOffer } from './getOffer';
import { listOffers } from './listOffers';
import { updateOffer } from './updateOffer';

describe('Offers API contracts', () => {
    let offerId: Id | null = null;

    beforeAll(async () => {
        const createResponse = await createOffer(offersFactory.makeCreateRequest());
        const createdOffer = parseContract(createOffer_ResponsePayload, createResponse.data);

        offerId = createdOffer.offerId;
    });

    afterAll(async () => {
        if (!offerId) {
            return;
        }

        await deleteOffer(offerId);
    });

    it('listOffers', async () => {
        const response = await listOffers();
        const parsedResponse = parseContract(listOffers_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.length).toBeGreaterThan(0);
        expect(parsedResponse.some((offer) => offer.offerId === offerId)).toBe(true);
    }, 15000);

    it('getOffer', async () => {
        expect(offerId).not.toBeNull();

        const response = await getOffer(offerId as Id);
        const parsedResponse = parseContract(getOffer_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.offerId).toBe(offerId);
    }, 15000);

    it('createOffer', async () => {
        const response = await createOffer(offersFactory.makeCreateRequest());
        const parsedResponse = parseContract(createOffer_ResponsePayload, response.data);

        try {
            expect([201]).toContain(response.status);
            expect(parsedResponse.offerId).toBeTruthy();
        } finally {
            await deleteOffer(parsedResponse.offerId);
        }
    }, 15000);

    it('updateOffer', async () => {
        expect(offerId).not.toBeNull();

        const updateRequest = offersFactory.makeUpdateRequest({
            title: 'Updated Factory Offer',
        });
        const response = await updateOffer(offerId as Id, updateRequest);
        const parsedResponse = parseContract(updateOffer_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.offerId).toBe(offerId);
        expect(parsedResponse.title).toBe(updateRequest.title);
    }, 15000);

    it('deleteOffer', async () => {
        const created = parseContract(
            createOffer_ResponsePayload,
            (await createOffer(offersFactory.makeCreateRequest())).data,
        );

        const response = await deleteOffer(created.offerId);

        expect([204]).toContain(response.status);
    }, 15000);
});
