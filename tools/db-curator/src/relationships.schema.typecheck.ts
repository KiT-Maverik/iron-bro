import type { RelationshipChange } from './relationships.schema.js';

/** Compile-time shape assertions in addition to Zod runtime validation. */
const good: RelationshipChange = {
    table: 'signal_publications',
    from: 'signal-a',
    to: 'article-a',
    replace: { to: 'article-b' },
};
void good;

// @ts-expect-error must choose exactly one operation
const missingAction: RelationshipChange = { table: 'signal_set_members', from: 'a', to: 'b' };
void missingAction;

// @ts-expect-error must not add and delete in the same config
const conflicting: RelationshipChange = { table: 'signal_set_members', from: 'a', to: 'b', add: true, delete: true };
void conflicting;

// @ts-expect-error table names are an allowlist
const unknown: RelationshipChange = { table: 'users', from: 'a', to: 'b', delete: true };
void unknown;

// @ts-expect-error replace needs at least one new endpoint
const emptyReplace: RelationshipChange = { table: 'signal_set_members', from: 'a', to: 'b', replace: {} };
void emptyReplace;
