import type { RefinementConfig } from '../types/refinement.types.js';

/** Facet field names shared by catalog, report payloads and reporting completeness. */
export const technologyFacetKeys = [
    'languages',
    'frameworks',
    'runtimes',
    'ecosystems',
    'tools',
    'agentEnvironments',
] as const;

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
                'architecture',
                'ci',
                'context',
                'dependencies',
                'documentation',
                'frontend',
                'github',
                'mcp',
                'security',
                'skills',
                'testing',
                'tooling',
                'types',
            ] as const,
        },
    },
    languages: { type: 'array', items: { type: 'string' } },
    frameworks: { type: 'array', items: { type: 'string' } },
    runtimes: { type: 'array', items: { type: 'string' } },
    ecosystems: { type: 'array', items: { type: 'string' } },
    tools: { type: 'array', items: { type: 'string' } },
    agentEnvironments: { type: 'array', items: { type: 'string' } },
    description: { type: 'string' },
    problem: { type: 'string' },
    consequences: { type: 'string' },
    detection: { type: 'string' },
    remediation: { type: 'string' },
    exceptions: { type: 'string' },
} as const satisfies RefinementConfig;
