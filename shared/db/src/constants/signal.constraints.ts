import type { OpenStringChoice, RefinementConfig } from '../types/refinement.types.js';

/** Facet field names shared by catalog, report payloads and reporting completeness. */
export const technologyFacetKeys = [
    'languages',
    'frameworks',
    'runtimes',
    'ecosystems',
    'tools',
    'agentEnvironments',
] as const;

/** Structured attribution fields shared by published signals and proposed signals. */
export const supportingPublicationConstraints = {
    title: { type: 'string', minLength: 1, maxLength: 300, normalize: { trim: true } },
    link: { type: 'string', format: 'url', maxLength: 2048, normalize: { trim: true } },
} as const satisfies RefinementConfig;

/** Avoid invisible control and bidi-override characters while permitting normal Unicode names. */
export const safeDisplayNamePattern = /^[^\x00-\x1F\x7F-\x9F\u202A-\u202E\u2066-\u2069]+$/;
/** Immutable, three-letter category codes; public numbers are assigned by PostgreSQL. */
/** Canonical category codes in alphabetical order for consistent presentation. */
export enum SignalCategoryCode {
    AIE = 'AIE',
    ALY = 'ALY',
    ARC = 'ARC',
    CDQ = 'CDQ',
    CRS = 'CRS',
    EFC = 'EFC',
    MNT = 'MNT',
    OBS = 'OBS',
    PRF = 'PRF',
    RLB = 'RLB',
    SEC = 'SEC',
    TST = 'TST',
    UXP = 'UXP',
}

/** Canonical category code for storage, authoring, MCP, and HTTP. */
export type SignalCategory = `${SignalCategoryCode}`;
export const signalCategoryCodeValues = Object.values(SignalCategoryCode) as [SignalCategory, ...SignalCategory[]];

/** Labels are presentation metadata, never alternative category identifiers. */
export const signalCategoryLabels: Readonly<Record<SignalCategory, string>> = {
    AIE: 'AI engineering',
    ALY: 'Accessibility',
    ARC: 'Architecture',
    CDQ: 'Code Quality',
    CRS: 'Correctness',
    EFC: 'Engineering Efficiency',
    MNT: 'Maintainability',
    OBS: 'Observability',
    PRF: 'Performance',
    RLB: 'Reliability',
    SEC: 'Security',
    TST: 'Test Quality',
    UXP: 'User Experience',
};;;

/** Derived public address; never a stored column or relational key. */
export function formatSignalCode(category: SignalCategory, index: number): string {
    if (!Number.isSafeInteger(index) || index <= 0)
        throw new RangeError('Signal index must be a positive safe integer');
    return `${category}-${String(index).padStart(3, '0')}`;
}

/** Parse the derived public code into the unique category/index DB identity. */
export function parseSignalCode(value: string): { category: SignalCategory; index: number } | null {
    const match = /^([A-Z]{3})-(0*[1-9][0-9]*)$/.exec(value);
    if (!match) return null;
    const category = match[1] as SignalCategory;
    if (!signalCategoryCodeValues.includes(category)) return null;
    const index = Number(match[2]);
    // The stored index is a positive PostgreSQL int4, not a display string.
    if (!Number.isSafeInteger(index) || index > 2147483647) return null;
    return { category, index };
}

/** Where to look: one or more review surfaces, independent of the problem category. */
export const signalAreaValues = [
    'frontend',
    'backend',
    'api',
    'database',
    'data-pipelines',
    'tests',
    'ci-cd',
    'infrastructure',
    'mobile',
    'tooling',
    'repository',
    'documentation',
    'dependencies',
    'agent-workflows',
    'mcp',
    'prompts',
    'agent-context',
    'agent-skills',
    'rag',
    'agent-personas',
    'model-integration',
    'cross-cutting',
    'types',
] as const;
export type SignalArea = (typeof signalAreaValues)[number];

/** Curated category and area taxonomy; technology facets remain open-ended. */
export const signalConstraints = {
    id: { type: 'string' },
    name: { type: 'string' },
    summary: { type: 'string' },
    source: { type: 'string', enum: ['human', 'ai'] as const },
    category: { type: 'string', enum: signalCategoryCodeValues },
    areas: { type: 'array', minItems: 1, items: { type: 'string', enum: signalAreaValues } },
    /**
     * Applicability of the signal to architectural styles (not a review category
     * and NOT one of the six required reporting facets). Empty = unclassified,
     * not universal. Use 'agnostic' explicitly only when style-independent.
     * These are suggested values; use 'other' for a known but unlisted style. New architectural approaches stay valid.
     */
    architectureStyles: {
        type: 'array',
        items: {
            type: 'string',
            suggestedValues: [
                'agnostic',
                'monolith',
                'modular-monolith',
                'microservices',
                'microfrontends',
                'serverless',
                'event-driven',
                'other',
            ] as const,
        },
    },
    languages: {
        type: 'array',
        items: {
            type: 'string',
            suggestedValues: [
                'agnostic',
                'typescript',
                'javascript',
                'python',
                'rust',
                'go',
                'java',
                'kotlin',
                'swift',
                'c',
                'cpp',
                'csharp',
                'php',
                'ruby',
                'dart',
                'scala',
                'elixir',
                'sql',
                'bash',
            ] as const,
        },
    },
    frameworks: {
        type: 'array',
        items: {
            type: 'string',
            suggestedValues: [
                'agnostic',
                'react',
                'nextjs',
                'angular',
                'vue',
                'nuxt',
                'svelte',
                'sveltekit',
                'express',
                'nestjs',
                'fastify',
                'django',
                'fastapi',
                'flask',
                'spring',
                'rails',
                'laravel',
                'flutter',
                'react-native',
                'aspnet',
            ] as const,
        },
    },
    runtimes: {
        type: 'array',
        items: {
            type: 'string',
            suggestedValues: [
                'nodejs',
                'bun',
                'deno',
                'browser',
                'cloudflare-workers',
                'jvm',
                'dotnet',
                'python',
                'php',
                'wasi',
            ] as const,
        },
    },
    ecosystems: {
        type: 'array',
        items: {
            type: 'string',
            suggestedValues: [
                'npm',
                'pnpm',
                'yarn',
                'pip',
                'poetry',
                'uv',
                'cargo',
                'maven',
                'gradle',
                'nuget',
                'composer',
                'rubygems',
                'pub',
                'go-modules',
            ] as const,
        },
    },
    tools: {
        type: 'array',
        items: {
            type: 'string',
            suggestedValues: [
                'typescript',
                'eslint',
                'prettier',
                'vitest',
                'jest',
                'playwright',
                'cypress',
                'webpack',
                'vite',
                'turborepo',
                'nx',
                'drizzle',
                'prisma',
                'docker',
                'github-actions',
            ] as const,
        },
    },
    agentEnvironments: {
        type: 'array',
        items: {
            type: 'string',
            suggestedValues: [
                'chatgpt',
                'codex',
                'claude-code',
                'cursor',
                'github-copilot',
                'gemini-cli',
                'aider',
                'cline',
                'continue',
                'windsurf',
            ] as const,
        },
    },
    description: { type: 'string' },
    problem: { type: 'string' },
    consequences: { type: 'string' },
    detection: { type: 'string' },
    recommendations: { type: 'string' },
    exceptions: { type: 'string' },
    supportingPublications: { type: 'array', minItems: 1, items: { type: 'object' } },
} as const satisfies RefinementConfig;

/** Recommended choices drive IDE completion and UI suggestions, not acceptance. */
export type TechnologyFacetKey = (typeof technologyFacetKeys)[number];
export type KnownTechnologyFacetValue<K extends TechnologyFacetKey> =
    (typeof signalConstraints)[K]['items']['suggestedValues'][number];
export type TechnologyFacetValue<K extends TechnologyFacetKey> = OpenStringChoice<KnownTechnologyFacetValue<K>>;
export type TechnologyFacetArray<K extends TechnologyFacetKey> = TechnologyFacetValue<K>[];

export type Language = TechnologyFacetValue<'languages'>;
export type Framework = TechnologyFacetValue<'frameworks'>;
export type Runtime = TechnologyFacetValue<'runtimes'>;
export type Ecosystem = TechnologyFacetValue<'ecosystems'>;
export type Tool = TechnologyFacetValue<'tools'>;
export type AgentEnvironment = TechnologyFacetValue<'agentEnvironments'>;
/** Architectural styles are independent of language/framework and reporting requirements. */
export type ArchitectureStyle = OpenStringChoice<
    (typeof signalConstraints.architectureStyles)['items']['suggestedValues'][number]
>;
export type ArchitectureStyleArray = ArchitectureStyle[];
