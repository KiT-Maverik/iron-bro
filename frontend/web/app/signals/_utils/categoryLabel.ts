import type { SignalCategoryCode } from '@iron-bro/db/safe';
import { signalCategoryByCode } from '@iron-bro/db/safe';

const specialLabels: Readonly<Record<string, string>> = {
    'ai-engineering': 'AI engineering',
    'user-experience': 'User Experience',
    'test-quality': 'Test Quality',
    'engineering-efficiency': 'Engineering Efficiency',
};

export function categoryLabel(category: string): string {
    const slug = Object.hasOwn(signalCategoryByCode, category)
        ? signalCategoryByCode[category as SignalCategoryCode]
        : category;
    return specialLabels[slug] ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Areas are review surfaces, not problem categories. */
export function areaLabel(area: string): string {
    const special: Readonly<Record<string, string>> = {
        api: 'API', 'ci-cd': 'CI/CD', mcp: 'MCP', rag: 'RAG',
        'agent-skills': 'Agent Skills', 'agent-context': 'Agent Context',
    };
    return special[area] ?? categoryLabel(area);
}
