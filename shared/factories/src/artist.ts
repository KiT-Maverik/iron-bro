import { makeAuditFields, makeId } from '@utils';

const makeDefaultArtist = () => ({
    ...makeAuditFields(),
    id: makeId(),
    userId: makeId(),
});

export const artistsFactory = {
    make: (overrides: Record<string, unknown> = {}) => ({
        ...makeDefaultArtist(),
        ...overrides,
    }),
};
