import assert from 'node:assert/strict';
import test from 'node:test';

import { useCasesContent } from './useCases.content';
import { filterUseCasesByAccess } from './useCasesFilter';

test('use-case tabs show the correct recipes in source order without mutating the catalog', () => {
    const items = useCasesContent.items;
    const initialOrder = items.map((item) => item.id);

    const all = filterUseCasesByAccess(items, 'all');
    const slopwalker = filterUseCasesByAccess(items, 'ainakin-slopwalker');
    const highGround = filterUseCasesByAccess(items, 'the-high-ground');

    assert.deepEqual(
        all.map((item) => item.id),
        initialOrder,
    );
    assert.equal(slopwalker.length, 7);
    assert.equal(highGround.length, 10);
    assert.ok(highGround.some((item) => item.id === 'standardized-technical-hiring'));
    assert.ok(highGround.some((item) => item.id === 'fair-technical-assessment'));
    assert.ok(slopwalker.every((item) => item.accessCategory === 'ainakin-slopwalker'));
    assert.ok(highGround.every((item) => item.accessCategory === 'the-high-ground'));
    assert.deepEqual(
        [...slopwalker.map((item) => item.id), ...highGround.map((item) => item.id)].sort(),
        [...initialOrder].sort(),
    );
    assert.deepEqual(
        items.map((item) => item.id),
        initialOrder,
    );
    assert.notStrictEqual(all, items);
});
