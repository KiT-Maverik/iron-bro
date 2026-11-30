import type { CreateProduct_RequestPayload, UpdateProduct_RequestPayload } from '@art/contracts';

import { makeAuditFields, makeId, nextSequence } from '@utils';

const makeDefaultProduct = (): CreateProduct_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        artId: makeId(),
        title: `Factory product ${value}`,
        description: `Factory product description ${value}`,
        productType: 'hoodie',
    };
};

const makeDefaultCreateRequest = (): CreateProduct_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        artId: makeId(),
        title: `Factory product ${value}`,
        description: `Factory product description ${value}`,
        productType: 'hoodie',
    };
};

export const productsFactory = {
    make: (overrides: Partial<CreateProduct_RequestPayload> = {}): CreateProduct_RequestPayload => ({
        ...makeDefaultProduct(),
        ...overrides,
    }),
    makeCreateRequest: (overrides: Partial<CreateProduct_RequestPayload> = {}): CreateProduct_RequestPayload => ({
        ...makeDefaultCreateRequest(),
        ...overrides,
    }),
    makeUpdateRequest: (request: UpdateProduct_RequestPayload): UpdateProduct_RequestPayload => ({
        ...request,
    }),
};
