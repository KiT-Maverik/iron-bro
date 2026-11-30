import assert from 'node:assert/strict';
import { describe, test, beforeEach } from 'node:test';
import { nextSequence, makeId, makeAuditFields } from './common.utils';

describe('Utils', () => {
    describe('nextSequence', () => {
        beforeEach(() => {
            // Reset sequence for each test by calling it and checking behavior
        });

        test('returns incrementing numbers starting from 1', () => {
            const first = nextSequence();
            const second = nextSequence();
            const third = nextSequence();

            assert.equal(first, 1);
            assert.equal(second, 2);
            assert.equal(third, 3);
        });

        test('each call increments the sequence', () => {
            const current = nextSequence();
            const next = nextSequence();

            assert.equal(next, current + 1);
        });

        test('sequence continues to increment across multiple calls', () => {
            const results: number[] = [];
            for (let i = 0; i < 5; i++) {
                results.push(nextSequence());
            }

            assert.equal(results[0], results[results.length - 1] - 4);
            for (let i = 1; i < results.length; i++) {
                assert.equal(results[i], results[i - 1] + 1);
            }
        });
    });

    describe('makeId', () => {
        test('returns a string', () => {
            const id = makeId();
            assert.equal(typeof id, 'string');
        });

        test('returns a non-empty string', () => {
            const id = makeId();
            assert.ok(id.length > 0);
        });

        test('returns a UUID format string', () => {
            const id = makeId();
            // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
            assert.match(id as string, uuidRegex);
        });

        test('returns different values on each call', () => {
            const id1 = makeId();
            const id2 = makeId();
            const id3 = makeId();

            assert.notEqual(id1, id2);
            assert.notEqual(id2, id3);
            assert.notEqual(id1, id3);
        });

        test('returns unique IDs for multiple calls', () => {
            const ids = new Set<string>();
            for (let i = 0; i < 100; i++) {
                ids.add(makeId() as string);
            }

            assert.equal(ids.size, 100);
        });
    });

    describe('makeAuditFields', () => {
        test('returns an object with required audit fields', () => {
            const auditFields = makeAuditFields();

            assert.ok('createdAt' in auditFields);
            assert.ok('createdById' in auditFields);
            assert.ok('modifiedAt' in auditFields);
            assert.ok('modifiedById' in auditFields);
        });

        test('returns dates as Date objects', () => {
            const auditFields = makeAuditFields();

            assert.ok(auditFields.createdAt instanceof Date);
            assert.ok(auditFields.modifiedAt instanceof Date);
        });

        test('returns IDs as strings', () => {
            const auditFields = makeAuditFields();

            assert.equal(typeof auditFields.createdById, 'string');
            assert.equal(typeof auditFields.modifiedById, 'string');
        });

        test('createdAt and modifiedAt are close in time', () => {
            const auditFields = makeAuditFields();
            const timeDiff = Math.abs(
                auditFields.modifiedAt.getTime() - auditFields.createdAt.getTime()
            );

            // Should be within 100ms of each other
            assert.ok(timeDiff < 100);
        });

        test('createdById and modifiedById are valid UUIDs', () => {
            const auditFields = makeAuditFields();
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

            assert.match(auditFields.createdById as string, uuidRegex);
            assert.match(auditFields.modifiedById as string, uuidRegex);
        });

        test('createdById and modifiedById are different IDs', () => {
            const auditFields = makeAuditFields();

            assert.notEqual(auditFields.createdById, auditFields.modifiedById);
        });

        test('returns different audit objects on each call', () => {
            const auditFields1 = makeAuditFields();
            const auditFields2 = makeAuditFields();

            assert.notEqual(auditFields1.createdById, auditFields2.createdById);
            assert.notEqual(auditFields1.modifiedById, auditFields2.modifiedById);
        });

        test('createdAt is not in the future', () => {
            const auditFields = makeAuditFields();
            const now = new Date();

            assert.ok(auditFields.createdAt <= now);
        });

        test('modifiedAt is not in the future', () => {
            const auditFields = makeAuditFields();
            const now = new Date();

            assert.ok(auditFields.modifiedAt <= now);
        });

        test('all fields have correct types', () => {
            const auditFields = makeAuditFields();

            assert.ok(auditFields.createdAt instanceof Date);
            assert.ok(typeof auditFields.createdById === 'string');
            assert.ok(auditFields.modifiedAt instanceof Date);
            assert.ok(typeof auditFields.modifiedById === 'string');
        });
    });
});

