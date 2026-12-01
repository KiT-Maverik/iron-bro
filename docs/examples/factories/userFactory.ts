/**
 * ARCHIVAL EXAMPLE ONLY — retired Art factory pattern, not executable.
 *
 * Original: shared/factories/src/user.ts
 * Purpose: preserve the typed make(overrides?), makeCreateRequest(overrides?),
 * and makeUpdateRequest(request) fixture-builder convention for possible
 * future Iron Bro integration/contract tests.
 *
 * The original imported deleted Art contracts and a UUID/sequence/audit-field
 * helper from the retired factory package. These imports are intentionally
 * commented out with the entire source below. Do not import this file or
 * reintroduce the package to run it. For new fixtures, derive types from
 * current Zod contracts, use deterministic inputs, and place fixtures next
 * to the tests that actually need them.
 *
 * This example is NOT part of any workspace, package export, or build.
 */

/*
import type { CreateUser_RequestPayload, UpdateUser_RequestPayload } from '@iron-bro/contracts';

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

*/
