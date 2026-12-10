import { signalCategoryLabels } from '@iron-bro/contracts/api';
import type { SignalArea } from '@iron-bro/db/safe';

/** Display labels derive from the canonical three-letter category taxonomy. */
export function categoryLabel(category: string): string {
    const match = Object.entries(signalCategoryLabels).find(([code]) => code === category);
    return match?.[1] ?? category.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Human-readable English labels for the canonical review-area slugs. */
export const reviewAreaLabels = {
    frontend: 'Frontend',
    backend: 'Backend',
    api: 'API',
    database: 'Database',
    'data-pipelines': 'Data Pipelines',
    tests: 'Testing',
    'ci-cd': 'CI/CD',
    infrastructure: 'Infrastructure',
    mobile: 'Mobile',
    tooling: 'Tooling',
    repository: 'Repository',
    documentation: 'Documentation',
    dependencies: 'Dependencies',
    'agent-workflows': 'Agent Workflows',
    mcp: 'MCP',
    prompts: 'Prompts',
    'agent-context': 'Agent Context',
    'agent-skills': 'Agent Skills',
    rag: 'RAG',
    'agent-personas': 'Agent Personas',
    'model-integration': 'Model Integration',
    'cross-cutting': 'Cross-cutting',
    types: 'Types',
} as const satisfies Readonly<Record<SignalArea, string>>;

/** Areas are review surfaces, not problem categories. */
export function areaLabel(area: string): string {
    return reviewAreaLabels[area as SignalArea] ?? categoryLabel(area);
}
