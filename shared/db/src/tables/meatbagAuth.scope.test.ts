import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { ownerSuperuserScopes } from '../constants/ownerSuperuser.constraints.js';
import {
    OwnerSuperuserScope_Enum,
    MeatbagSessions_Table,
    MeatbagLoginOtps_Table,
} from './meatbagAuth.table.js';

test('Superuser scope fields are native PostgreSQL enum arrays, not arbitrary text', () => {
    assert.equal(OwnerSuperuserScope_Enum.enumName, 'owner_superuser_scope');
    assert.deepEqual(OwnerSuperuserScope_Enum.enumValues, ownerSuperuserScopes);
    assert.equal(MeatbagSessions_Table.stepupScopes.getSQLType(), 'owner_superuser_scope[]');
    assert.equal(MeatbagLoginOtps_Table.scopes.getSQLType(), 'owner_superuser_scope[]');
    assert.ok(ownerSuperuserScopes.includes('reviews:delete'));
    assert.ok(ownerSuperuserScopes.includes('reviews:anonymization'));
    assert.ok(ownerSuperuserScopes.includes('reviews:safeguards'));
    const sessionChecks = getTableConfig(MeatbagSessions_Table).checks.map((check) => check.name);
    const otpChecks = getTableConfig(MeatbagLoginOtps_Table).checks.map((check) => check.name);
    assert.ok(sessionChecks.includes('meatbag_sessions_stepup_scopes_valid'));
    assert.ok(otpChecks.includes('meatbag_login_otps_scopes_valid'));
});
