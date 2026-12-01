import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GetSignal_Input_Schema } from './getSignal';

test('detail requires a bounded, non-empty signal ID', () => {
    assert.equal(GetSignal_Input_Schema.safeParse({id:'CI-001'}).success, true);
    assert.equal(GetSignal_Input_Schema.safeParse({id:''}).success, false);
    assert.equal(GetSignal_Input_Schema.safeParse({id:'x'.repeat(129)}).success, false);
    assert.equal(GetSignal_Input_Schema.safeParse({id:'CI-001',extra:true}).success, false);
});
