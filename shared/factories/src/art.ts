import type { CreateArt_RequestPayload, UpdateArt_RequestPayload } from '@art/contracts';
import { makeAuditFields, makeId, nextSequence } from '@utils';

const makeDefaultArt = (): CreateArt_RequestPayload => {
    const value = nextSequence();
    const authorId = makeId();
    const ownerId = makeId();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        description: `Factory art description ${value} long enough`,
        authorId,
        ownerId,
        published: false,
        title: `Factory art ${value} title`,
        style: ['minimalism'],
        tags: [`factory-${value}`],
        previewUrl: `https://example.com/arts/${value}.jpg`,
    };
};

const makeDefaultCreateRequest = (): CreateArt_RequestPayload => {
    const value = nextSequence();
    const authorId = makeId();
    const ownerId = makeId();
    const auditFields = makeAuditFields();

    return {
        createdAt: auditFields.createdAt?.toISOString(),
        modifiedAt: auditFields.modifiedAt?.toISOString(),
        createdById: auditFields.createdById,
        modifiedById: auditFields.modifiedById,
        authorId,
        ownerId,
        published: false,
        description: `Factory art description ${value} long enough`,
        title: `Factory art ${value} title`,
        style: ['minimalism'],
        tags: [`factory-${value}`],
        previewUrl: `https://example.com/arts/${value}.jpg`,
    };
};

export const artsFactory = {
    make: (overrides: Partial<CreateArt_RequestPayload> = {}): CreateArt_RequestPayload => ({
        ...makeDefaultArt(),
        ...overrides,
    }),
    makeCreateRequest: (overrides: Partial<CreateArt_RequestPayload> = {}): CreateArt_RequestPayload => ({
        ...makeDefaultCreateRequest(),
        ...overrides,
    }),
    makeUpdateRequest: (request: UpdateArt_RequestPayload): UpdateArt_RequestPayload => ({
        ...request,
    }),
};
