import type { RelationshipChange } from './relationships.schema.js';

const from = { table: 'signals', entityId: '00000000-0000-4000-8000-000000000001' } as const;
const to = { table: 'signal_sets', entityId: '00000000-0000-4000-8000-000000000002' } as const;

const valid: RelationshipChange = { from, to, operation: 'add' };
void valid;

// @ts-expect-error operation must be specified
const missingOperation: RelationshipChange = { from, to };
void missingOperation;

// @ts-expect-error operations must match the enum
const wrongOperation: RelationshipChange = { from, to, operation: 'replace' };
void wrongOperation;

// @ts-expect-error no legacy add boolean is allowed
const legacyOperation: RelationshipChange = { from, to, add: true };
void legacyOperation;

// @ts-expect-error entityId is required
const missingId: RelationshipChange = { from: { table: 'signals' }, to, operation: 'add' };
void missingId;

const wrongTable: RelationshipChange = {
    // @ts-expect-error invalid entity table pair
    from: { table: 'publications', entityId: from.entityId },
    to,
    operation: 'add',
};
void wrongTable;

// @ts-expect-error top-level table field is not part of the contract, and operation is required
const wrongShape: RelationshipChange = { table: 'signal_set_members', from, to };
void wrongShape;
