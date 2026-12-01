import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GetSignal_Input_Schema, ListSignals_Input_Schema, ListSignals_Output_Schema } from './signals';

test('list requires exactly one valid category and bounded cursor pagination', () => {
  assert.deepEqual(ListSignals_Input_Schema.parse({category:'ci'}), {category:'ci',limit:20});
  assert.equal(ListSignals_Input_Schema.parse({category:'ci',limit:'50'}).limit, 50);
  for (const value of [{}, {category:['ci']}, {category:'made-up'},
      {category:'ci',limit:10000}, {category:'ci',limit:0},
      {category:'ci',cursor:''}, {category:'ci',extra:true}]) {
    assert.equal(ListSignals_Input_Schema.safeParse(value).success, false);
  }
});

test('details require a bounded non-empty identifier', () => {
  assert.equal(GetSignal_Input_Schema.safeParse({id:'CI-001'}).success, true);
  assert.equal(GetSignal_Input_Schema.safeParse({id:''}).success, false);
  assert.equal(GetSignal_Input_Schema.safeParse({id:'x'.repeat(129)}).success, false);
  assert.equal(ListSignals_Output_Schema.safeParse({signals:[],nextCursor:null}).success,true);
});
