import type { CreateUser_RequestPayload, UpdateUser_RequestPayload } from '@art/contracts';

import { makeAuditFields, makeId, nextSequence } from '@utils';

const makeDefaultUser = (): CreateUser_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        displayName: `Factory User ${value}`,
        bio: `Factory user biography ${value}`,
        email: `factory-user-${value}@art.local`,
        avatar: null,
        coverImage: null,
    };
};

const makeDefaultCreateRequest = (): CreateUser_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        displayName: `Factory User ${value}`,
        bio: `Factory user biography ${value}`,
        email: `factory-user-${value}@art.local`,
        avatar: null,
        coverImage: null,
    };
};

export const usersFactory = {
    make: (overrides: Partial<CreateUser_RequestPayload> = {}): CreateUser_RequestPayload => ({
        ...makeDefaultUser(),
        ...overrides,
    }),
    makeCreateRequest: (overrides: Partial<CreateUser_RequestPayload> = {}): CreateUser_RequestPayload => ({
        ...makeDefaultCreateRequest(),
        ...overrides,
    }),
    makeUpdateRequest: (request: UpdateUser_RequestPayload): UpdateUser_RequestPayload => ({
        ...request,
    }),
};
