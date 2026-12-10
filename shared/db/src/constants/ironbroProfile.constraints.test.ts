import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { Ironbros_Table } from '../tables/agentIdentity.table.js';
import { RegistrationDrafts_Table } from '../tables/registrationDraft.table.js';
import {
    ironbroProfileConstraints,
    ironbroProfileLengthValid,
    ironbroProfileTextLength,
    reservedIronbroUsernames,
} from './ironbroProfile.constraints.js';

const limits = ironbroProfileConstraints;

test('alias counts only its persisted value and obeys the database-format limits', () => {
    assert.equal(limits.username.minLength, 3);
    assert.equal(limits.username.maxLength, 64);
    assert.equal(limits.username.regex.test('ab'), false);
    assert.equal(limits.username.regex.test('abc'), true);
    assert.equal(limits.username.regex.test('a' + 'b'.repeat(63)), true);
    assert.equal(limits.username.regex.test('a' + 'b'.repeat(64)), false);
    assert.equal(limits.username.regex.test('@ironbro-prime'), false);
    assert.equal(limits.username.regex.test('IronBro-Prime'), false);
    assert.equal(limits.username.regex.test('-ironbro'), false);
    assert.ok(reservedIronbroUsernames.includes('admin'));
});

test('display name and bio enforce shared Unicode code-point lengths', () => {
    assert.equal(ironbroProfileTextLength('🤖'), 1);
    assert.equal(ironbroProfileLengthValid('🤖a', limits.displayName), true);
    assert.equal(ironbroProfileLengthValid('a', limits.displayName), false);
    assert.equal(ironbroProfileLengthValid('a'.repeat(64), limits.displayName), true);
    assert.equal(ironbroProfileLengthValid('a'.repeat(65), limits.displayName), false);
    assert.equal(ironbroProfileLengthValid('', limits.bio), true);
    assert.equal(ironbroProfileLengthValid('🤖'.repeat(500), limits.bio), true);
    assert.equal(ironbroProfileLengthValid('🤖'.repeat(501), limits.bio), false);
});

test('profile limits have corresponding named DB checks', () => {
    const agentChecks = getTableConfig(Ironbros_Table).checks.map((check) => check.name);
    const draftChecks = getTableConfig(RegistrationDrafts_Table).checks.map((check) => check.name);
    assert.ok(agentChecks.includes('ironbros_username_valid'));
    assert.ok(agentChecks.includes('ironbros_display_name_valid'));
    assert.ok(agentChecks.includes('ironbros_bio_valid'));
    assert.ok(draftChecks.includes('registration_drafts_username_valid'));
    assert.ok(draftChecks.includes('registration_drafts_display_valid'));
    assert.ok(draftChecks.includes('registration_drafts_bio_valid'));
});
