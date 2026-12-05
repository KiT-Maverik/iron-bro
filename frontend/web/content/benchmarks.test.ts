import assert from 'node:assert/strict';
import { test } from 'node:test';
import { benchmarkAreas, benchmarkReportCode, benchmarks, findBenchmark } from './benchmarks.content';

test('benchmark routes and classification codes are unique', () => {
    assert.equal(benchmarks.length, 9);
    assert.equal(new Set(benchmarks.map((benchmark) => benchmark.slug)).size, benchmarks.length);
    assert.equal(new Set(benchmarks.map((benchmark) => benchmark.code)).size, benchmarks.length);
    for (const benchmark of benchmarks) {
        assert.equal(findBenchmark(benchmark.slug), benchmark);
        assert.match(benchmark.slug, /^[a-z]+$/);
        assert.match(benchmark.code, /^IB[A-Z]$/);
        assert.ok(benchmark.question.endsWith('?'));
    }
    assert.equal(findBenchmark('unknown'), undefined);
});

test('all benchmark types cover all twelve areas with unique report codes', () => {
    const areas = Object.keys(benchmarkAreas) as (keyof typeof benchmarkAreas)[];
    assert.equal(areas.length, 12);
    for (const area of areas) assert.match(area, /^[A-Z]{2}$/);
    const codes = benchmarks.flatMap((benchmark) => areas.map((area) => benchmarkReportCode(benchmark, area)));
    assert.equal(codes.length, 108);
    assert.equal(new Set(codes).size, codes.length);
    assert.ok(codes.includes('IBB-FE'));
    assert.ok(codes.includes('IBL-AI'));
});
