import type { CreateOffer_RequestPayload, UpdateOffer_RequestPayload } from '@art/contracts';

import { makeAuditFields, makeId, nextSequence } from '@utils';

const makeDefaultOffer = (): CreateOffer_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        artId: makeId(),
        published: false,
        title: `Factory offer ${value}`,
        description: `Factory offer description ${value}`,
        type: 'PERMANENT',
        executorScopeType: 'FFA',
        approvalPolicy: 'AUTO_APPROVE',
        freezeTime: 'MONTH',
        validFrom: null,
        validTo: null,
        exclusive: false,
        sealed: false,
    };
};

const makeDefaultCreateRequest = (): CreateOffer_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        artId: makeId(),
        published: false,
        title: `Factory offer ${value}`,
        description: `Factory offer description ${value}`,
        type: 'PERMANENT',
        executorScopeType: 'FFA',
        approvalPolicy: 'AUTO_APPROVE',
        freezeTime: 'MONTH',
        validFrom: null,
        validTo: null,
        exclusive: false,
        sealed: false,
    };
};

export const offersFactory = {
    make: (overrides: Partial<CreateOffer_RequestPayload> = {}): CreateOffer_RequestPayload => ({
        ...makeDefaultOffer(),
        ...overrides,
    }),
    makeCreateRequest: (overrides: Partial<CreateOffer_RequestPayload> = {}): CreateOffer_RequestPayload => ({
        ...makeDefaultCreateRequest(),
        ...overrides,
    }),
    makeUpdateRequest: (request: UpdateOffer_RequestPayload): UpdateOffer_RequestPayload => ({
        ...request,
    }),
};
