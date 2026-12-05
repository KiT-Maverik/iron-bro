import assert from 'node:assert/strict';
import { test } from 'node:test';
import { benchmarkAreas, benchmarks, findBenchmark } from './benchmarks.content';

test('benchmark routes are unique and resolve to their definitions', () => {
    assert.equal(benchmarks.length, 9);
    assert.equal(new Set(benchmarks.map((benchmark) => benchmark.slug)).size, benchmarks.length);
    for (const benchmark of benchmarks) {
        assert.equal(findBenchmark(benchmark.slug), benchmark);
        assert.match(benchmark.slug, /^[a-z]+$/);
        assert.ok(benchmark.question.endsWith('?'));
        assert.ok(benchmark.areas.length > 0);
        assert.equal(new Set(benchmark.areas).size, benchmark.areas.length);
        for (const area of benchmark.areas) {
            assert.ok(Object.hasOwn(benchmarkAreas, area));
        }
    }
    assert.equal(findBenchmark('unknown'), undefined);
});
