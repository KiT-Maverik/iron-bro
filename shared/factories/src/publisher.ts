import { makeAuditFields, makeId } from '@utils';

const makeDefaultPublisher = () => ({
    ...makeAuditFields(),
    id: makeId(),
    userId: makeId(),
});

export const publishersFactory = {
    make: (overrides: Record<string, unknown> = {}) => ({
        ...makeDefaultPublisher(),
        ...overrides,
    }),
};
