import type { CreatePropositionNote_RequestPayload, UpdatePropositionNote_RequestPayload } from '@art/contracts';

import { makeAuditFields, makeId, nextSequence } from '@utils';

const makeDefaultPropositionNote = (): CreatePropositionNote_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        propositionId: makeId(),
        message: `Factory proposition note ${value}`,
    };
};

const makeDefaultCreateRequest = (): CreatePropositionNote_RequestPayload => {
    const value = nextSequence();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        propositionId: makeId(),
        message: `Factory proposition note ${value}`,
    };
};

export const propositionNotesFactory = {
    make: (overrides: Partial<CreatePropositionNote_RequestPayload> = {}): CreatePropositionNote_RequestPayload => ({
        ...makeDefaultPropositionNote(),
        ...overrides,
    }),
    makeCreateRequest: (
        overrides: Partial<CreatePropositionNote_RequestPayload> = {},
    ): CreatePropositionNote_RequestPayload => ({
        ...makeDefaultCreateRequest(),
        ...overrides,
    }),
    makeUpdateRequest: (request: UpdatePropositionNote_RequestPayload): UpdatePropositionNote_RequestPayload => ({
        ...request,
    }),
};
