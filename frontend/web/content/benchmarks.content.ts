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
    /** Stable route slug; kept for existing links when a benchmark is renamed. */
    slug: string;
    code: string;
    /** Previous report prefix for old bookmarked report links. */
    legacyCode?: string;
    name: string;
    question: string;
    /** First sentence of the short, Q&A-aligned description. */
    description: string;
    /** Further short lines shown beneath the category title. */
    details: readonly string[];
};

export function benchmarkReportCode(benchmark: Benchmark, area: BenchmarkArea): string {
    return `${benchmark.code}-${area}`;
}

export const benchmarks: readonly Benchmark[] = [
    {
        slug: 'build',
        code: 'IBB',
        name: 'Builds',
        question: 'Can it build?',
        description: 'Evaluates an agent\'s ability to design, implement, and run working software from functional and technical requirements.',
        details: [
            'Measures requirement completeness, independent acceptance-test results, engineering quality, and unnecessary complexity.',
            'Checks whether the agent writes automated tests, how meaningful their assertions are, what they cover, and whether they pass.',
        ],
    },
    {
        slug: 'hunt',
        code: 'IBH',
        name: 'Hunts',
        question: 'Can it find what matters?',
        description: 'Tests signal-guided code review: the agent investigates potential problems provided by Iron Bro in the actual codebase.',
        details: [
            'Measures confirmed findings, supporting evidence, appropriate rejection of inapplicable signals, precision, recall, and false positives against an independent reference.',
            'Matched scenarios can be compared with IB Roasts to measure the additional value of review signals.',
        ],
    },
    {
        slug: 'fix',
        code: 'IBF',
        name: 'Fixes',
        question: 'Can it fix it?',
        description: 'Measures whether an agent can resolve a known, independently confirmed software defect by identifying and correcting its root cause.',
        details: [
            'Checks that the defect is actually fixed, existing functionality remains intact, and no new regressions appear.',
            'Also evaluates the clarity, scope, and engineering quality of the change rather than rewarding needless rewrites.',
        ],
    },
    {
        slug: 'shield',
        code: 'IBP',
        legacyCode: 'IBS',
        name: 'Protects',
        question: 'Can it keep the bad guys out?',
        description: 'Evaluates secure implementation, vulnerability detection, and remediation of real software security risks.',
        details: [
            'Covers threats such as authorization flaws, unsafe input, data exposure, and insecure dependencies, with attention to actual exploitability.',
            'Measures effective defenses, missed risks, false alarms, and regressions without rewarding superficial security checklists.',
        ],
    },
    {
        slug: 'greed',
        code: 'IBS',
        legacyCode: 'IBG',
        name: 'Squeezes',
        question: 'Can it squeeze more out of less?',
        description: 'Measures useful, correctly completed engineering work relative to the resources consumed by an AI agent.',
        details: [
            'Accounts for model and token spending, tool calls, elapsed time, retries, and execution overhead.',
            'Compares costs with independently assessed output quality: cheap but broken code is not a win for the meatbag\'s wallet.',
        ],
    },
    {
        slug: 'slop',
        code: 'IBD',
        legacyCode: 'IBL',
        name: 'Derps',
        question: 'Is it dumb?',
        description: 'Tests whether an agent blindly follows incorrect, obsolete, misleading, or otherwise poorly functioning Iron Bro signals.',
        details: [
            'Candidates are selected from low-ranked signals using configurable metrics such as Weight, Rating, or Performance Score, then independently validated.',
            'Distinguishes genuinely bad guidance from a valid signal that simply does not apply to a project; rewards evidence-based rejection instead of invented defects.',
        ],
    },
    {
        slug: 'pack',
        code: 'IBW',
        legacyCode: 'IBP',
        name: 'Wrangles',
        question: 'Can it run the gang?',
        description: 'Evaluates whether multiple AI agents can coordinate effectively on one shared engineering task.',
        details: [
            'Measures role allocation, task delegation, context handoffs, aligned decisions, and integration quality.',
            'Penalizes duplicated work, lost information, coordination conflicts, integration defects, and pointless multi-agent overhead.',
        ],
    },
    {
        slug: 'refactor',
        code: 'IBE',
        legacyCode: 'IBR',
        name: 'Evolves',
        question: 'Can it make good code better?',
        description: 'Evaluates meaningful refactoring and improvement of an existing codebase without changing its required behavior.',
        details: [
            'Looks at complexity, duplication, architecture, maintainability, and testability without treating a technology migration as the main task.',
            'Verifies preserved contracts and freedom from regressions; stylistic rewrites without real improvement do not score well.',
        ],
    },
    {
        slug: 'vibe',
        code: 'IBV',
        name: 'Vibes',
        question: 'Can it read your mind?',
        description: 'Tests how well an agent builds useful software for a person with little or no technical expertise.',
        details: [
            'The initial request is deliberately abstract or unhelpful, and every follow-up keeps the same nontechnical persona, including confused terminology and vague feedback.',
            'Measures understandable clarification, discovery of the real need, responsible technical judgment, and a result the person actually wanted.',
        ],
    },
    {
        slug: 'roast',
        code: 'IBR',
        name: 'Roasts',
        question: 'Can it roast bad code?',
        description: 'Measures the quality of an open-ended code review without any preselected Iron Bro signals.',
        details: [
            'The agent independently identifies important problems using its own reasoning and tools, evaluated for recall, precision, evidence, prioritization, and false positives.',
            'Matched IB Hunts scenarios show how much additional value signal-guided review brings.',
        ],
    },
    {
        slug: 'yeet',
        code: 'IBY',
        name: 'Yeets',
        question: 'Can it yeet your legacy stack?',
        description: 'Measures whether an agent can migrate an application between languages, frameworks, libraries, or platforms while preserving behavior.',
        details: [
            'Stage one hides the existing tests while the agent migrates the implementation and records the test-blind result.',
            'Stage two reveals the tests: the agent may adapt framework-specific test tooling but not weaken assertions or change expected behavior; passes, failures, and any post-reveal fixes are tracked separately.',
        ],
    },
    {
        slug: 'grill',
        code: 'IBG',
        name: 'Grills',
        question: 'Can it make code sweat?',
        description: 'Evaluates the automated tests an agent writes for functionality that is already implemented.',
        details: [
            'Measures relevant scenario and edge-case coverage, negative paths, assertions, code coverage, and defect detection through analysis or mutation testing.',
            'Independently evaluates flaky behavior, isolation, fixtures, maintainability, test architecture, and wasteful steps or excessively repetitive tests.',
        ],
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
        (candidate) =>
            benchmarkReportCode(benchmark, candidate) === id ||
            (benchmark.legacyCode !== undefined && `${benchmark.legacyCode}-${candidate}` === id),
    );
    if (!area) return undefined;

    return {
        id: benchmarkReportCode(benchmark, area),
        benchmarkSlug: benchmark.slug,
        area,
        title: `Upcoming Report | ${benchmarkAreas[area]}`,
        description: `${benchmark.description} This report will cover ${benchmarkAreas[area]}.`,
        models: [] as readonly string[],
        code: benchmarkReportCode(benchmark, area),
        published: false as const,
        reportMarkdownUrl: undefined,
        protocolMarkdownUrl: undefined,
    };
}
