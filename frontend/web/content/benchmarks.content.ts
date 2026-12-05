export const benchmarkAreas = {
    frontend: 'Frontend',
    backend: 'Backend',
    api: 'API',
    database: 'Database',
    testing: 'Testing',
    fullstack: 'Full-stack',
    infrastructure: 'Infrastructure',
} as const;

type BenchmarkArea = keyof typeof benchmarkAreas;

type Benchmark = {
    slug: string;
    name: string;
    question: string;
    description: string;
    areas: readonly BenchmarkArea[];
};

const commonAreas = ['frontend', 'backend', 'api', 'database', 'testing', 'fullstack'] as const;

export const benchmarks: readonly Benchmark[] = [
    {
        slug: 'build',
        name: 'Build',
        question: 'Can it build?',
        description: 'Engineering quality and functional success when building software.',
        areas: commonAreas,
    },
    {
        slug: 'hunt',
        name: 'Hunt',
        question: 'Can it spot bullshit?',
        description: 'Finding real engineering problems without inventing new ones.',
        areas: commonAreas,
    },
    {
        slug: 'fix',
        name: 'Fix',
        question: 'Can it fix it?',
        description: 'Resolving confirmed problems without introducing regressions.',
        areas: commonAreas,
    },
    {
        slug: 'shield',
        name: 'Shield',
        question: 'Is it secure?',
        description: 'Secure implementation, vulnerability detection and remediation.',
        areas: ['frontend', 'backend', 'api', 'database', 'infrastructure', 'fullstack'],
    },
    {
        slug: 'greed',
        name: 'Greed',
        question: 'Is it worth it?',
        description: 'Engineering quality relative to the cost of reaching it.',
        areas: commonAreas,
    },
    {
        slug: 'slop',
        name: 'Slop',
        question: 'Is it dumb?',
        description: 'Primitive engineering mistakes and resistance to low-quality review signals.',
        areas: commonAreas,
    },
    {
        slug: 'pack',
        name: 'Pack',
        question: 'Can it play along?',
        description: 'Multi-agent teamwork, delegation and role allocation.',
        areas: ['frontend', 'backend', 'api', 'testing', 'fullstack'],
    },
    {
        slug: 'refactor',
        name: 'Refactor',
        question: 'Can it clean up?',
        description: 'Improving, migrating and porting existing software without losing functionality.',
        areas: commonAreas,
    },
    {
        slug: 'vibe',
        name: 'Vibe',
        question: 'Can it read your mind?',
        description: 'Building useful software from vague, nontechnical instructions.',
        areas: ['frontend', 'backend', 'api', 'fullstack'],
    },
];

export function findBenchmark(slug: string) {
    return benchmarks.find((benchmark) => benchmark.slug === slug);
}
