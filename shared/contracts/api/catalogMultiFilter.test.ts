import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    catalogEnumFilterSchema,
    CatalogMultiFilter_Schema,
    normalizeCatalogFilter,
    splitCatalogFilter,
} from './catalogMultiFilter';
import { ListSignals_Input_Schema } from './signals/listSignals';
import { ListSignalSets_Input_Schema } from './sets';
import { GetSets_Input_Schema } from '../mcp/getSets';

test('single and comma-separated selections share a normalized, deterministic wire contract', () => {
    assert.equal(CatalogMultiFilter_Schema.parse('typescript'), 'typescript');
    assert.equal(CatalogMultiFilter_Schema.parse('typescript, python,typescript'), 'python,typescript');
    assert.equal(normalizeCatalogFilter(['typescript', 'python', 'typescript']), 'python,typescript');
    assert.deepEqual(splitCatalogFilter('python,typescript'), ['python', 'typescript']);
    assert.equal(
        ListSignals_Input_Schema.parse({ category: 'ARC,AIE,AIE', area: 'frontend,backend' }).category,
        'AIE,ARC',
    );
    assert.equal(
        ListSignalSets_Input_Schema.parse({ frameworks: 'react,vue', tools: 'eslint,prettier' }).tools,
        'eslint,prettier',
    );
});
test('strict validation rejects malformed and excess filters on both catalogs', () => {
    const invalid = [
        '',
        'typescript,',
        ',python',
        'typescript,,python',
        'x'.repeat(129),
        'x'.repeat(16) + ',x'.repeat(17),
        Array.from({ length: 17 }, (_, index) => 'f' + index).join(','),
    ];
    for (const value of invalid) {
        assert.equal(CatalogMultiFilter_Schema.safeParse(value).success, false, value);
        assert.equal(ListSignals_Input_Schema.safeParse({ languages: value }).success, false, value);
    }
    assert.equal(ListSignals_Input_Schema.safeParse({ category: 'AIE,UNKNOWN' }).success, false);
    assert.equal(ListSignalSets_Input_Schema.safeParse({ area: 'frontend,UNKNOWN' }).success, false);
    assert.equal(ListSignalSets_Input_Schema.safeParse({ category: ['AIE', 'ARC'] }).success, false);
    assert.equal(catalogEnumFilterSchema(['AIE', 'ARC']).safeParse('ARC,AIE').success, true);
});

test('agnostic applicability cannot be mixed with concrete filter selections', () => {
    for (const field of ['architectureStyles', 'languages', 'frameworks'] as const) {
        assert.equal(ListSignals_Input_Schema.safeParse({ [field]: 'agnostic' }).success, true);
        assert.equal(ListSignals_Input_Schema.safeParse({ [field]: 'typescript,agnostic' }).success, false);
        assert.equal(ListSignalSets_Input_Schema.safeParse({ [field]: 'typescript,agnostic' }).success, false);
    }
});

test('public multi-select does not change the existing MCP get_sets input contract', () => {
    assert.deepEqual(Object.keys(GetSets_Input_Schema.shape).sort(), [
        'area',
        'category',
        'frameworks',
        'languages',
        'sortBy',
        'sortOrder',
        'type',
    ]);
    assert.equal(GetSets_Input_Schema.safeParse({ category: 'AIE', languages: 'typescript' }).success, true);
    assert.equal(GetSets_Input_Schema.safeParse({ category: 'AIE,ARC' }).success, false);
    assert.equal(GetSets_Input_Schema.safeParse({ languages: 'python,typescript' }).success, true);
    assert.equal(GetSets_Input_Schema.safeParse({ tools: 'eslint' }).success, false);
    assert.equal(ListSignalSets_Input_Schema.safeParse({ tools: 'eslint', category: 'AIE,ARC' }).success, true);
});
