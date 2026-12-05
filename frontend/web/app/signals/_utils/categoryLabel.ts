import { signalCategoryLabels } from '@iron-bro/contracts/api';

/** Display labels derive from the canonical three-letter category taxonomy. */
export function categoryLabel(category: string): string {
    const match = Object.entries(signalCategoryLabels).find(([code]) => code === category);
    return match?.[1] ?? category.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Areas are review surfaces, not problem categories. */
export function areaLabel(area: string): string {
    const special: Readonly<Record<string, string>> = {
        api: 'API',
        'ci-cd': 'CI/CD',
        mcp: 'MCP',
        rag: 'RAG',
        'agent-skills': 'Agent Skills',
        'agent-context': 'Agent Context',
    };
    return special[area] ?? categoryLabel(area);
}
