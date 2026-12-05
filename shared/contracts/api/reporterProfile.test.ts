import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    ReporterProfileApi_CreateRequest_Schema,
    ReporterProfileApi_GetResponse_Schema,
    ReporterProfileApi_UpdateRequest_Schema,
    WebReporterProfile_CreateRequest_Schema,
    WebReporterProfile_UpdateRequest_Schema,
    WebReporterProfile_GetResponse_Schema,
} from './reporterProfile';

const persona = { displayName: 'Iron Bro Alpha', identityType: 'iron-bro' };
test('MCP and internal transport cannot carry legal names, social identifiers or leaderboard consent', () => {
    for (const field of [
        'firstName',
        'lastName',
        'linkedinId',
        'showOnLeaderboard',
        'userId',
        'personalIdentityConsentAt',
    ]) {
        assert.equal(
            ReporterProfileApi_CreateRequest_Schema.safeParse({ ...persona, [field]: 'private' }).success,
            false,
            field,
        );
        assert.equal(ReporterProfileApi_UpdateRequest_Schema.safeParse({ [field]: 'private' }).success, false, field);
        assert.equal(
            ReporterProfileApi_GetResponse_Schema.safeParse({
                exists: true,
                profile: { ...persona, [field]: 'private' },
            }).success,
            false,
            field,
        );
    }
    assert.equal(ReporterProfileApi_CreateRequest_Schema.safeParse({}).success, true);
});
test('web-only owner identity supports nullable personal fields and explicit acknowledgement', () => {
    assert.equal(
        WebReporterProfile_CreateRequest_Schema.safeParse({
            ...persona,
            firstName: 'Ada',
            lastName: 'Lovelace',
            linkedinId: 'ada-lovelace',
            showOnLeaderboard: false,
            consentToPersonalAttribution: true,
        }).success,
        true,
    );
    assert.equal(
        WebReporterProfile_UpdateRequest_Schema.safeParse({
            firstName: null,
            lastName: null,
            linkedinId: null,
        }).success,
        true,
    );
    assert.equal(WebReporterProfile_UpdateRequest_Schema.safeParse({}).success, false);
    assert.equal(
        WebReporterProfile_UpdateRequest_Schema.safeParse({ consentToPersonalAttribution: true }).success,
        false,
    );
    assert.equal(WebReporterProfile_CreateRequest_Schema.safeParse({ userId: 'evil' }).success, false);
    assert.equal(
        WebReporterProfile_CreateRequest_Schema.safeParse({
            ...persona,
            consentToPersonalAttribution: false,
        }).success,
        false,
    );
    assert.equal(
        WebReporterProfile_GetResponse_Schema.safeParse({
            exists: true,
            profile: {
                ...persona,
                firstName: null,
                lastName: null,
                linkedinId: null,
                showOnLeaderboard: false,
                hasPersonalIdentity: false,
                hasAcknowledgedIdentityRisk: false,
            },
        }).success,
        true,
    );
});
