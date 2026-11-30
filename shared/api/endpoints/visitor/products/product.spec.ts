import type { Id } from '@art/contracts';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import {
    createProduct_ResponsePayload,
    getProduct_ResponsePayload,
    listProducts_ResponsePayload,
    updateProduct_ResponsePayload,
} from '@art/contracts';
import { productsFactory } from '@art/factories';

import { parseContract } from '@utils';

import { createProduct } from './createProduct';
import { deleteProduct } from './deleteProduct';
import { getProduct } from './getProduct';
import { listProducts } from './listProducts';
import { updateProduct } from './updateProduct';

describe('Products API contracts', () => {
    let productId: Id | null = null;

    beforeAll(async () => {
        const createResponse = await createProduct(productsFactory.makeCreateRequest());
        const createdProduct = parseContract(createProduct_ResponsePayload, createResponse.data);

        productId = createdProduct.id;
    });

    afterAll(async () => {
        if (!productId) {
            return;
        }

        await deleteProduct(productId);
    });

    it('listProducts', async () => {
        const response = await listProducts();
        const parsedResponse = parseContract(listProducts_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.every((product) => Boolean(product.artId))).toBe(true);
        expect(parsedResponse.length).toBeGreaterThan(0);
        expect(parsedResponse.some((product) => product.id === productId)).toBe(true);
    }, 15000);

    it('getProduct', async () => {
        expect(productId).not.toBeNull();

        const response = await getProduct(productId as Id);
        const parsedResponse = parseContract(getProduct_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.artId).toBeTruthy();
        expect(parsedResponse.id).toBe(productId);
    }, 15000);

    it('createProduct', async () => {
        const response = await createProduct(productsFactory.makeCreateRequest());
        const parsedResponse = parseContract(createProduct_ResponsePayload, response.data);

        try {
            expect([201]).toContain(response.status);
            expect(parsedResponse.artId).toBeTruthy();
            expect(parsedResponse.id).toBeTruthy();
        } finally {
            await deleteProduct(parsedResponse.id);
        }
    }, 15000);

    it('updateProduct', async () => {
        expect(productId).not.toBeNull();

        const updateRequest = productsFactory.makeUpdateRequest({
            title: 'Updated Factory Product',
        });
        const response = await updateProduct(productId as Id, updateRequest);
        const parsedResponse = parseContract(updateProduct_ResponsePayload, response.data);

        expect(response.status).toBe(200);
        expect(parsedResponse.artId).toBeTruthy();
        expect(parsedResponse.id).toBe(productId);
        expect(parsedResponse.title).toBe(updateRequest.title);
    }, 15000);

    it('deleteProduct', async () => {
        const created = parseContract(
            createProduct_ResponsePayload,
            (await createProduct(productsFactory.makeCreateRequest())).data,
        );

        const response = await deleteProduct(created.id);

        expect([204]).toContain(response.status);
    }, 15000);
});
