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
/** The only permitted path segment in a generated LinkedIn profile link. */
export const linkedinIdPattern = /^[A-Za-z0-9][A-Za-z0-9-]{1,98}[A-Za-z0-9]$/;

export const signalReporterConstraints = {
    firstName: {
        type: 'string',
        minLength: 1,
        maxLength: 100,
        regex: safeDisplayNamePattern,
        normalize: { trim: true },
    },
    lastName: {
        type: 'string',
        minLength: 1,
        maxLength: 100,
        regex: safeDisplayNamePattern,
        normalize: { trim: true },
    },
    linkedinId: { type: 'string', minLength: 3, maxLength: 100, regex: linkedinIdPattern, normalize: { trim: true } },
} as const satisfies RefinementConfig;

/** Curated signal categories; facets remain open-ended values. */
export const signalConstraints = {
    id: { type: 'string' },
    name: { type: 'string' },
    summary: { type: 'string' },
    source: { type: 'string', enum: ['human', 'ai'] as const },
    categories: {
        type: 'array',
        items: {
            type: 'string',
            enum: [
                'accessibility',
                'ai-engineering',
                'api',
                'architecture',
                'backend',
                'ci',
                'cloud',
                'code-quality',
                'data-engineering',
                'database',
                'dependencies',
                'documentation',
                'frontend',
                'github',
                'mobile',
                'observability',
                'performance',
                'reliability',
                'security',
                'testing',
                'tooling',
                'types',
                'ux',
                'other',
            ] as const,
        },
    },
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
    remediation: { type: 'string' },
    exceptions: { type: 'string' },
    supportingPublications: { type: 'array', minItems: 1, items: { type: 'object' } },
    reporter: { type: 'object' },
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
