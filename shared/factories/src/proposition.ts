import type { CreateProposition_RequestPayload, UpdateProposition_RequestPayload } from '@art/contracts';

import { makeAuditFields, makeId, nextSequence } from '@utils';

const makeDefaultProposition = (): CreateProposition_RequestPayload => {
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        offerId: makeId(),
        authorId: makeId(),
        pages: [makeId()],
        arts: [makeId()],
        products: [makeId()],
        status: 'DRAFT',
    };
};

const makeDefaultCreateRequest = (): CreateProposition_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        offerId: makeId(),
        authorId: makeId(),
        pages: [makeId()],
        arts: [makeId()],
        products: [makeId()],
        status: value % 2 === 0 ? 'PENDING' : 'DRAFT',
    };
};

export const propositionsFactory = {
    make: (overrides: Partial<CreateProposition_RequestPayload> = {}): CreateProposition_RequestPayload => ({
        ...makeDefaultProposition(),
        ...overrides,
    }),
    makeCreateRequest: (
        overrides: Partial<CreateProposition_RequestPayload> = {},
    ): CreateProposition_RequestPayload => ({
        ...makeDefaultCreateRequest(),
        ...overrides,
    }),
    makeUpdateRequest: (request: UpdateProposition_RequestPayload): UpdateProposition_RequestPayload => ({
        ...request,
    }),
};
