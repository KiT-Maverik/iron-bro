import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseIdentityUpdate } from './identityPayload';

function form(values: Record<string, string>): FormData {
    const result = new FormData();
    for (const [key, value] of Object.entries(values)) result.set(key, value);
    return result;
}
const approved = { consentToPersonalAttribution: 'on' };

test('blank redacted fields never trigger destructive clears', () => {
    const update = parseIdentityUpdate(
        form({ ...approved, firstName: '', lastName: '', linkedinId: '', showOnLeaderboard: 'false' }),
    );
    assert.deepEqual(update, { showOnLeaderboard: false, consentToPersonalAttribution: true });
    assert.equal(Object.prototype.hasOwnProperty.call(update, 'firstName'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(update, 'lastName'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(update, 'linkedinId'), false);
});
test('explicit clearing is precise and never touches unrelated fields', () => {
    const update = parseIdentityUpdate(form({ ...approved, clear_firstName: 'on' }));
    assert.deepEqual(update, { firstName: null, consentToPersonalAttribution: true });
});
test('identity edit and clear for same field cannot both happen', () => {
    assert.throws(() => parseIdentityUpdate(form({ ...approved, firstName: 'Alice', clear_firstName: 'on' })));
});
test('any sensitive edit requires human acknowledgement', () => {
    assert.throws(() => parseIdentityUpdate(form({ firstName: 'Alice' })));
    assert.throws(() => parseIdentityUpdate(form({ ...approved })));
});
test('voluntary first name and public visibility are independently validated', () => {
    const result = parseIdentityUpdate(form({ ...approved, firstName: 'Alice', showOnLeaderboard: 'true' }));
    assert.equal(result.firstName, 'Alice');
    assert.equal(result.showOnLeaderboard, true);
});
