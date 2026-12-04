import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ListSignals_Input_Schema, SignalListCursor_Schema, makeListCursor, parseListCursor } from './listSignals';

const signal = {
    category: 'ARC',
    index: 17,
    id: '00000000-0000-4000-8000-000000000017',
};

const filters = { category: 'ARC' as const, area: 'backend' as const, setId: '00000000-0000-4000-8000-000000000044' };

test('HTTP cursor round-trip preserves UUID position and filter binding, not a signal identity', () => {
    const cursor = makeListCursor(signal, filters);
    assert.ok(cursor.startsWith('v1.'));
    assert.ok(cursor.length < 4096);
    assert.deepEqual(parseListCursor(cursor, filters), signal);
    assert.equal(ListSignals_Input_Schema.safeParse({ ...filters, cursor }).success, true);
    assert.equal(ListSignals_Input_Schema.parse({ ...filters, limit: 50, cursor }).limit, 8);
    assert.equal(ListSignals_Input_Schema.parse({ ...filters, limit: 24, cursor }).limit, 24);
});

test('HTTP cursor refuses any changed filter combination or malformed position', () => {
    const cursor = makeListCursor(signal, filters);
    const invalid = [
        { ...filters, category: 'SEC', cursor },
        { ...filters, area: 'mcp', cursor },
        { ...filters, setId: '00000000-0000-4000-8000-000000000045', cursor },
        { category: 'ARC', area: 'backend', cursor },
        { ...filters, cursor: 'ARC:17:' + signal.id },
        { ...filters, cursor: 'v1.malformed' },
    ];
    for (const input of invalid) {
        assert.equal(ListSignals_Input_Schema.safeParse(input).success, false);
    }
    assert.equal(SignalListCursor_Schema.safeParse('x'.repeat(4097)).success, false);
    assert.throws(() => parseListCursor(cursor, { ...filters, setId: '00000000-0000-4000-8000-000000000045' }));
});

test('HTTP cursor allows set-only pagination, but binds that set exactly', () => {
    const cursor = makeListCursor(signal, { setId: '00000000-0000-4000-8000-000000000044' });
    assert.deepEqual(parseListCursor(cursor, { setId: '00000000-0000-4000-8000-000000000044' }), signal);
    assert.equal(
        ListSignals_Input_Schema.safeParse({ setId: '00000000-0000-4000-8000-000000000044', cursor }).success,
        true,
    );
    assert.equal(
        ListSignals_Input_Schema.safeParse({ setId: '00000000-0000-4000-8000-000000000099', cursor }).success,
        false,
    );
});

test('cursor binds every public catalog facet and never mixes pages from different technologies', () => {
    const selected = {
        category: 'AIE' as const,
        languages: 'typescript',
        frameworks: 'nextjs',
        tools: 'eslint',
        architectureStyles: 'microservices',
    };
    const cursor = makeListCursor(signal, selected);
    assert.deepEqual(parseListCursor(cursor, selected), signal);
    assert.equal(ListSignals_Input_Schema.safeParse({ ...selected, cursor }).success, true);
    for (const field of ['languages', 'frameworks', 'tools', 'architectureStyles'] as const) {
        assert.equal(ListSignals_Input_Schema.safeParse({ ...selected, [field]: 'agnostic', cursor }).success, false);
    }
    assert.equal(ListSignals_Input_Schema.safeParse({ cursor }).success, false);
    assert.equal(ListSignals_Input_Schema.safeParse({}).success, true);
    assert.equal(ListSignals_Input_Schema.safeParse({ languages: 'typescript' }).success, true);
    assert.equal(ListSignals_Input_Schema.safeParse({ languages: ['typescript', 'python'] }).success, false);
});

test('numeric pages are validated without changing existing cursor semantics', () => {
    assert.equal(ListSignals_Input_Schema.safeParse({ category: 'ARC', page: '195', limit: '12' }).success, true);
    assert.equal(ListSignals_Input_Schema.safeParse({ page: 1 }).success, true);
    for (const page of ['0', '-2', '1.5', 'invalid', '10001']) {
        assert.equal(ListSignals_Input_Schema.safeParse({ page }).success, false, page);
    }
    const cursor = makeListCursor(signal, filters);
    assert.equal(ListSignals_Input_Schema.safeParse({ ...filters, cursor, page: 2 }).success, false);
    assert.equal(ListSignals_Input_Schema.safeParse({ ...filters, cursor }).success, true);
});
