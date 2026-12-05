import assert from 'node:assert/strict';
import test from 'node:test';

import { useCasesContent } from './useCases.content';
import { filterUseCasesByAccess } from './useCasesFilter';

test('use-case tabs show the correct recipes in source order without mutating the catalog', () => {
    const items = useCasesContent.items;
    const initialOrder = items.map((item) => item.id);

    const all = filterUseCasesByAccess(items, 'all');
    const free = filterUseCasesByAccess(items, 'ainakin-slopwalker');
    const premium = filterUseCasesByAccess(items, 'the-high-ground');

    assert.deepEqual(
        all.map((item) => item.id),
        initialOrder,
    );
    assert.equal(free.length, 6);
    assert.equal(premium.length, 9);
    assert.ok(free.every((item) => item.accessCategory === 'ainakin-slopwalker'));
    assert.ok(premium.every((item) => item.accessCategory === 'the-high-ground'));
    assert.deepEqual(
        [...free.map((item) => item.id), ...premium.map((item) => item.id)].sort(),
        [...initialOrder].sort(),
    );
    assert.deepEqual(
        items.map((item) => item.id),
        initialOrder,
    );
    assert.notStrictEqual(all, items);
});
