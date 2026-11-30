import type { Id } from '@art/contracts';
import { v4 as uuidv4 } from 'uuid';

let sequence = 0;

export const nextSequence = () => {
    sequence += 1;
    return sequence;
};

export const makeId = (): Id => uuidv4() as Id;

export const makeAuditFields = () => {
    const timestamp = new Date();

    return {
        createdAt: timestamp,
        createdById: makeId(),
        modifiedAt: timestamp,
        modifiedById: makeId(),
    };
};
