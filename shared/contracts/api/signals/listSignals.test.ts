import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ListSignals_Input_Schema, ListSignals_Output_Schema } from './listSignals';

test('list requires one valid category and enforces bounded cursor pagination', () => {
    assert.deepEqual(ListSignals_Input_Schema.parse({category:'ci'}), {category:'ci', limit:20});
    assert.equal(ListSignals_Input_Schema.parse({category:'ci', limit:'50'}).limit, 50);
    for (const value of [{}, {category:['ci']}, {category:'made-up'},
        {category:'ci',limit:10000}, {category:'ci',limit:0},
        {category:'ci',cursor:''}, {category:'ci',extra:true}]) {
        assert.equal(ListSignals_Input_Schema.safeParse(value).success, false);
    }
    assert.equal(ListSignals_Output_Schema.safeParse({signals:[], nextCursor:null}).success, true);
});
