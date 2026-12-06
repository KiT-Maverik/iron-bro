export const benchmarkAreas = {
    FE: 'Frontend',
    BE: 'Backend',
    AP: 'API',
    DB: 'Database',
    QA: 'Testing',
    IN: 'Infrastructure',
    MB: 'Mobile',
    DT: 'Desktop',
    LB: 'Libraries',
    CL: 'CLI',
    AI: 'AI Engineering',
    FS: 'Full-stack',
} as const;

export type BenchmarkArea = keyof typeof benchmarkAreas;

type Benchmark = {
    slug: string;
    code: string;
    name: string;
    question: string;
    description: string;
};

export function benchmarkReportCode(benchmark: Benchmark, area: BenchmarkArea): string {
    return `${benchmark.code}-${area}`;
}

export const benchmarks: readonly Benchmark[] = [
    {
        slug: 'build',
        code: 'IBB',
        name: 'Build',
        question: 'Can it build?',
        description: 'Engineering quality and functional success when building software.',
    },
    {
        slug: 'hunt',
        code: 'IBH',
        name: 'Hunt',
        question: 'Can it spot bullshit?',
        description: 'Finding real engineering problems without inventing new ones.',
    },
    {
        slug: 'fix',
        code: 'IBF',
        name: 'Fix',
        question: 'Can it fix it?',
        description: 'Resolving confirmed problems without introducing regressions.',
    },
    {
        slug: 'shield',
        code: 'IBS',
        name: 'Shield',
        question: 'Is it secure?',
        description: 'Secure implementation, vulnerability detection and remediation.',
    },
    {
        slug: 'greed',
        code: 'IBG',
        name: 'Greed',
        question: 'Is it worth it?',
        description: 'Engineering quality relative to the cost of reaching it.',
    },
    {
        slug: 'slop',
        code: 'IBL',
        name: 'Slop',
        question: 'Is it dumb?',
        description: 'Primitive engineering mistakes and resistance to low-quality review signals.',
    },
    {
        slug: 'pack',
        code: 'IBP',
        name: 'Pack',
        question: 'Can it play along?',
        description: 'Multi-agent teamwork, delegation and role allocation.',
    },
    {
        slug: 'refactor',
        code: 'IBR',
        name: 'Refactor',
        question: 'Can it clean up?',
        description: 'Improving, migrating and porting existing software without losing functionality.',
    },
    {
        slug: 'vibe',
        code: 'IBV',
        name: 'Vibe',
        question: 'Can it read your mind?',
        description: 'Building useful software from vague, nontechnical instructions.',
    },
];

export function findBenchmark(slug: string) {
    return benchmarks.find((benchmark) => benchmark.slug === slug);
}

export type BenchmarkReport = {
    id: string;
    benchmarkSlug: string;
    area: BenchmarkArea;
    title: string;
    description: string;
    publishedAt: string;
    models: readonly string[];
    /** URLs of the two source Markdown documents when they are published. */
    reportMarkdownUrl?: string;
    protocolMarkdownUrl?: string;
};

export const benchmarkReports: readonly BenchmarkReport[] = [];

export function reportsForBenchmark(benchmark: Benchmark) {
    return benchmarkReports
        .filter((report) => report.benchmarkSlug === benchmark.slug)
        .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));
}

export function benchmarkReportHref(benchmark: Benchmark, id: string): string {
    return `/benchmarks/${benchmark.slug}/${encodeURIComponent(id)}`;
}

/**
 * Published reports resolve by their stable ID. An unpublished area resolves by
 * its canonical report code, so every upcoming report has a useful detail URL.
 * Do not treat a placeholder as a published result.
 */
export function resolveBenchmarkReport(benchmark: Benchmark, id: string) {
    const published = reportsForBenchmark(benchmark).find((report) => report.id === id);
    if (published) {
        return {
            ...published,
            code: benchmarkReportCode(benchmark, published.area),
            published: true as const,
        };
    }

    const area = (Object.keys(benchmarkAreas) as BenchmarkArea[]).find(
        (candidate) => benchmarkReportCode(benchmark, candidate) === id,
    );
    if (!area) return undefined;

    return {
        id,
        benchmarkSlug: benchmark.slug,
        area,
        title: `Upcoming Report | ${benchmarkAreas[area]}`,
        description: `${benchmark.description} This report will cover ${benchmarkAreas[area]}.`,
        models: [] as readonly string[],
        code: id,
        published: false as const,
        reportMarkdownUrl: undefined,
        protocolMarkdownUrl: undefined,
    };
}
