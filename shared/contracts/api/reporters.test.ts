import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    PublicReporter_Schema,
    ListReporters_Input_Schema,
    ListReporters_Output_Schema,
    GetReporter_Input_Schema,
    GetReporter_Output_Schema,
} from './reporters';

const id = '11111111-1111-4111-8111-111111111111';
const pseudonymous = {
    id,
    displayName: 'Iron Bro Alpha',
    identityType: 'iron-bro',
    firstName: null,
    lastName: null,
    linkedinId: null,
    publishedSignalCount: 12,
};
test('public reporter contract allows a pseudonym with no real-world identifiers', () => {
    assert.equal(PublicReporter_Schema.safeParse(pseudonymous).success, true);
    assert.equal(
        PublicReporter_Schema.safeParse({
            ...pseudonymous,
            firstName: 'Ada',
            lastName: 'Lovelace',
            linkedinId: 'ada-lovelace',
        }).success,
        true,
    );
    for (const field of [
        'userId',
        'authSubject',
        'submittedByUserId',
        'reporterUserId',
        'personalIdentityConsentAt',
        'reviewSessionId',
    ]) {
        assert.equal(PublicReporter_Schema.safeParse({ ...pseudonymous, [field]: id }).success, false);
    }
    assert.equal(
        ListReporters_Output_Schema.safeParse({
            reporters: [pseudonymous],
            total: 1,
            hasMore: false,
        }).success,
        true,
    );
    assert.equal(
        GetReporter_Output_Schema.safeParse({
            reporter: pseudonymous,
            signals: [],
            hasMore: false,
        }).success,
        true,
    );
});
test('public reporter endpoints enforce bounded pagination and opaque UUIDs', () => {
    assert.deepEqual(ListReporters_Input_Schema.parse({}), { limit: 8, offset: 0 });
    for (const limit of [51, 'invalid', 10])
        assert.deepEqual(ListReporters_Input_Schema.parse({ limit }), { limit: 8, offset: 0 });
    assert.deepEqual(ListReporters_Input_Schema.parse({ limit: 24 }), { limit: 24, offset: 0 });
    assert.equal(ListReporters_Input_Schema.safeParse({ offset: -1 }).success, false);
    assert.equal(ListReporters_Input_Schema.safeParse({ userId: id }).success, false);
    assert.equal(GetReporter_Input_Schema.safeParse({ id }).success, true);
    assert.equal(GetReporter_Input_Schema.safeParse({ id: 'not-a-uuid' }).success, false);
    assert.equal(GetReporter_Input_Schema.safeParse({ id, includeHidden: true }).success, false);
});
