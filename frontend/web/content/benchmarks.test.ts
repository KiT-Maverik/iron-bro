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
    assert.equal(benchmarks.length, 12);
    assert.equal(new Set(benchmarks.map((benchmark) => benchmark.slug)).size, benchmarks.length);
    assert.equal(new Set(benchmarks.map((benchmark) => benchmark.code)).size, benchmarks.length);
    for (const benchmark of benchmarks) {
        assert.equal(findBenchmark(benchmark.slug), benchmark);
        assert.match(benchmark.slug, /^[a-z]+$/);
        assert.match(benchmark.code, /^IB[A-Z]$/);
        assert.ok(benchmark.question.endsWith('?'));
    }
    assert.equal(findBenchmark('unknown'), undefined);
    assert.deepEqual(
        benchmarks.map(({ name, code }) => [name, code]),
        [
            ['Builds', 'IBB'],
            ['Hunts', 'IBH'],
            ['Fixes', 'IBF'],
            ['Protects', 'IBP'],
            ['Squeezes', 'IBS'],
            ['Derps', 'IBD'],
            ['Wrangles', 'IBW'],
            ['Evolves', 'IBE'],
            ['Vibes', 'IBV'],
            ['Roasts', 'IBR'],
            ['Yeets', 'IBY'],
            ['Grills', 'IBG'],
        ],
    );
    for (const benchmark of benchmarks) {
        assert.equal(typeof benchmark.description, 'string', benchmark.name);
        assert.equal(Object.hasOwn(benchmark, 'details'), false, benchmark.name);
        assert.ok(benchmark.description.length >= 90, benchmark.name);
        assert.ok(!benchmark.description.includes('\\n'), benchmark.name);
        assert.ok(!benchmark.description.endsWith('..'), benchmark.name);
        const sentences = benchmark.description.split(/\\.\\s+(?=[A-Z])/);
        assert.ok(sentences.length >= 2 && sentences.length <= 3, benchmark.name);
    }
    assert.doesNotMatch(findBenchmark('hunt')!.description, /matched scenarios|IB Roasts/i);
    assert.doesNotMatch(findBenchmark('roast')!.description, /matched|IB Hunts/i);
    assert.doesNotMatch(findBenchmark('shield')!.description, /covers threats such as|authorization flaws/i);
});

test('all benchmark types cover all twelve areas with unique report codes', () => {
    const areas = Object.keys(benchmarkAreas) as (keyof typeof benchmarkAreas)[];
    assert.equal(areas.length, 12);
    for (const area of areas) assert.match(area, /^[A-Z]{2}$/);
    const codes = benchmarks.flatMap((benchmark) => areas.map((area) => benchmarkReportCode(benchmark, area)));
    assert.equal(codes.length, 144);
    assert.equal(new Set(codes).size, codes.length);
    assert.ok(codes.includes('IBB-FE'));
    assert.ok(codes.includes('IBD-AI'));
    assert.ok(codes.includes('IBG-QA'));
    assert.ok(codes.includes('IBY-FE'));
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

test('old bookmarked report codes resolve to new unique canonical codes', () => {
    const legacy = [
        ['shield', 'IBS', 'IBP'],
        ['greed', 'IBG', 'IBS'],
        ['slop', 'IBL', 'IBD'],
        ['pack', 'IBP', 'IBW'],
        ['refactor', 'IBR', 'IBE'],
    ] as const;

    for (const [slug, oldPrefix, newPrefix] of legacy) {
        const benchmark = findBenchmark(slug);
        assert.ok(benchmark);
        assert.equal(benchmark.legacyCode, oldPrefix);
        assert.equal(benchmark.code, newPrefix);
        for (const area of Object.keys(benchmarkAreas)) {
            const oldId = `${oldPrefix}-${area}`;
            const resolved = resolveBenchmarkReport(benchmark, oldId);
            assert.ok(resolved);
            assert.equal(resolved.published, false);
            assert.equal(resolved.code, `${newPrefix}-${area}`);
            assert.equal(resolved.id, resolved.code);
            assert.equal(benchmarkReportHref(benchmark, resolved.code), `/benchmarks/${slug}/${newPrefix}-${area}`);
        }
    }
});
