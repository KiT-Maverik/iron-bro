import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    benchmarkAreas,
    benchmarkReportCode,
    benchmarkReportHref,
    benchmarks,
    findBenchmark,
    resolveBenchmarkReport,
} from './benchmarks.content';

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

test('all upcoming benchmark reports resolve to an individual detail URL without publishing fake results', () => {
    for (const benchmark of benchmarks) {
        for (const [area, name] of Object.entries(benchmarkAreas)) {
            const code = benchmarkReportCode(benchmark, area as keyof typeof benchmarkAreas);
            const href = benchmarkReportHref(benchmark, code);
            const report = resolveBenchmarkReport(benchmark, code);
            assert.equal(href, `/benchmarks/${benchmark.slug}/${code}`);
            assert.ok(report);
            assert.equal(report.code, code);
            assert.equal(report.area, area);
            assert.equal(report.title, `Upcoming Report | ${name}`);
            assert.equal(report.published, false);
            assert.equal(report.reportMarkdownUrl, undefined);
            assert.equal(report.protocolMarkdownUrl, undefined);
        }
        assert.equal(resolveBenchmarkReport(benchmark, 'UNKNOWN'), undefined);
        assert.equal(resolveBenchmarkReport(benchmark, 'IBB-NO'), undefined);
        assert.equal(resolveBenchmarkReport(benchmark, '../IBB-FE'), undefined);
    }
});
